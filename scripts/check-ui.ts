import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const files: string[] = []
const walk = (dir: string) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    else if (/\.tsx?$/.test(name)) files.push(path)
  }
}
walk('src')

const banned = /window\.(confirm|alert|prompt)\b|(?<![.\w$])(alert|confirm|prompt)\s*\(/
const hits: string[] = []
for (const file of files) {
  readFileSync(file, 'utf-8').split(/\r?\n/).forEach((line, i) => {
    if (banned.test(line)) hits.push(`${file}:${i + 1}: ${line.trim()}`)
  })
}

if (hits.length > 0) {
  console.error(`發現原生對話框：\n${hits.join('\n')}`)
  process.exit(1)
}
console.log(`check:ui OK（掃描 ${files.length} 個檔案）`)
