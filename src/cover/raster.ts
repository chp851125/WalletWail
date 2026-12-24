import { flatten, type Mat, type Shape } from './shapes.ts'

export type Grid = (string | null)[][]

export const newGrid = (cols: number, rows: number, fill: string | null = null): Grid =>
  Array.from({ length: rows }, () => Array<string | null>(cols).fill(fill))

// 掃描線填色（非零環繞），線條以距離判定
export function rasterize(grid: Grid, cell: number, shape: Shape, m: Mat, color: string) {
  const [rows, cols] = [grid.length, grid[0].length]
  const lines = flatten(shape.d, m, 5)
  if (shape.w > 0) {
    const half = Math.max((shape.w * Math.hypot(m[0], m[1])) / 2, cell * 0.5)
    for (const pts of lines) {
      for (let i = 1; i < pts.length; i++) {
        const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]]
        const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / (cell * 0.5)))
        for (let k = 0; k <= n; k++) {
          const x = ax + ((bx - ax) * k) / n
          const y = ay + ((by - ay) * k) / n
          for (let gy = Math.floor((y - half) / cell); gy <= (y + half) / cell; gy++) {
            for (let gx = Math.floor((x - half) / cell); gx <= (x + half) / cell; gx++) {
              if (gy < 0 || gx < 0 || gy >= rows || gx >= cols) continue
              if (Math.hypot((gx + 0.5) * cell - x, (gy + 0.5) * cell - y) <= half) grid[gy][gx] = color
            }
          }
        }
      }
    }
    return
  }
  for (let gy = 0; gy < rows; gy++) {
    const y = (gy + 0.5) * cell
    const hits: [number, number][] = []
    for (const pts of lines) {
      for (let i = 1; i < pts.length; i++) {
        const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]]
        if (ay <= y === by <= y) continue
        hits.push([ax + ((y - ay) / (by - ay)) * (bx - ax), ay < by ? 1 : -1])
      }
    }
    hits.sort((p, q) => p[0] - q[0])
    let wind = 0
    for (let i = 0; i + 1 < hits.length; i++) {
      wind += hits[i][1]
      if (!wind) continue
      const from = Math.max(0, Math.ceil(hits[i][0] / cell - 0.5))
      const to = Math.min(cols - 1, Math.floor(hits[i + 1][0] / cell - 0.5))
      for (let gx = from; gx <= to; gx++) grid[gy][gx] = color
    }
  }
}

// 同色橫向連續格合併成一條路徑
export function gridSvg(grid: Grid, cell: number): string {
  const paths = new Map<string, string>()
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const color = row[x]
      let end = x + 1
      while (end < row.length && row[end] === color) end++
      if (color) paths.set(color, `${paths.get(color) ?? ''}M${x} ${y}h${end - x}v1h-${end - x}z`)
      x = end
    }
  })
  const body = [...paths].map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join('')
  return `<g transform="scale(${cell})" shape-rendering="crispEdges">${body}</g>`
}
