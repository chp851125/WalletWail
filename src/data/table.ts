const ENCODING_ERROR =
  'games.tsv 編碼無法辨識，請用 Excel 另存為『Unicode 文字』或『CSV UTF-8』'

export function decodeBytes(buf: ArrayBuffer): string {
  const [a, b] = new Uint8Array(buf, 0, Math.min(2, buf.byteLength))
  if (a === 0xff && b === 0xfe) return new TextDecoder('utf-16le').decode(buf)
  if (a === 0xfe && b === 0xff) return new TextDecoder('utf-16be').decode(buf)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf)
  } catch {
    throw new Error(ENCODING_ERROR)
  }
}

function detectDelimiter(text: string): string {
  let tabs = 0
  let commas = 0
  let quoted = false
  for (const ch of text) {
    if (ch === '"') quoted = !quoted
    else if (quoted) continue
    else if (ch === '\t') tabs++
    else if (ch === ',') commas++
    else if (ch === '\n' || ch === '\r') break
  }
  return tabs > commas ? '\t' : ','
}

export function parseTable(text: string): string[][] {
  const src = text.replace(/^﻿/, '')
  const delimiter = detectDelimiter(src)
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false

  const endRow = () => {
    row.push(field)
    if (row.some((f) => f.trim() !== '')) rows.push(row)
    row = []
    field = ''
  }

  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (quoted) {
      if (ch !== '"') field += ch
      else if (src[i + 1] === '"') {
        field += '"'
        i++
      } else quoted = false
    } else if (ch === '"' && field === '') quoted = true
    else if (ch === delimiter) {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      endRow()
    } else field += ch
  }
  endRow()
  return rows
}
