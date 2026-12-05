import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf-8')) as {
  scripts: Record<string, string>
}
const names = [
  'validate',
  ...Object.keys(pkg.scripts).filter((n) => n.startsWith('check:') && n !== 'check:all'),
]

const results = names.map((name) => {
  const started = Date.now()
  const run = spawnSync(`npm run --silent ${name}`, {
    shell: true,
    encoding: 'utf-8',
    maxBuffer: 32 * 1024 * 1024,
  })
  const ok = run.status === 0
  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(20)} ${seconds}s`)
  if (!ok) console.log(`${run.stdout ?? ''}${run.stderr ?? ''}${run.error?.message ?? ''}`)
  return ok
})

const failed = results.filter((ok) => !ok).length
console.log(`\n${results.length - failed}/${results.length} 通過`)
if (failed > 0) process.exit(1)
