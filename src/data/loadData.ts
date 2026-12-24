import { toGame } from './normalize.ts'
import { decodeBytes, parseTable } from './table.ts'
import type { Game, Meta } from './types.ts'

async function fetchData(file: string): Promise<Response> {
  // 每次向伺服器確認版本，避免新程式配到瀏覽器快取的舊資料
  const res = await fetch(`${import.meta.env.BASE_URL}data/${file}`, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`無法讀取 ${file}（HTTP ${res.status}）`)
  return res
}

export async function loadMeta(): Promise<Meta> {
  const res = await fetchData('meta.json')
  return (await res.json()) as Meta
}

export async function loadGames(meta?: Meta): Promise<Game[]> {
  const [res, m] = await Promise.all([fetchData('games.tsv'), meta ?? loadMeta()])
  const rows = parseTable(decodeBytes(await res.arrayBuffer()))
  return rows.slice(1).map((row) => toGame(row, m))
}
