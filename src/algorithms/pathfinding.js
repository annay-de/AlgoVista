export function dijkstra(grid, start, end) {
  const steps = []
  const rows = grid.length
  const cols = grid[0].length
  const dist = Array.from({ length: rows }, () => Array(cols).fill(Infinity))
  const prev = Array.from({ length: rows }, () => Array(cols).fill(null))
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false))

  dist[start.row][start.col] = 0
  const queue = [{ ...start, dist: 0 }]

  while (queue.length > 0) {
    queue.sort((a, b) => a.dist - b.dist)
    const current = queue.shift()
    const { row, col } = current

    if (visited[row][col]) continue
    visited[row][col] = true

    if (row === end.row && col === end.col) break

    steps.push({ row, col, type: 'visited' })

    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const nr = row + dr
      const nc = col + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      if (visited[nr][nc] || grid[nr][nc] === 'wall') continue

      const weight = grid[nr][nc] === 'weight' ? 10 : 1
      const newDist = dist[row][col] + weight

      if (newDist < dist[nr][nc]) {
        dist[nr][nc] = newDist
        prev[nr][nc] = { row, col }
        queue.push({ row: nr, col: nc, dist: newDist })
      }
    }
  }

  const path = []
  let current = end
  while (current && prev[current.row][current.col]) {
    path.unshift(current)
    current = prev[current.row][current.col]
  }
  if (current && current.row === start.row && current.col === start.col) {
    path.unshift(start)
  }

  return { steps, path: path.length > 1 ? path : [] }
}

export function aStar(grid, start, end) {
  const steps = []
  const rows = grid.length
  const cols = grid[0].length

  const heuristic = (r, c) => Math.abs(r - end.row) + Math.abs(c - end.col)

  const gScore = Array.from({ length: rows }, () => Array(cols).fill(Infinity))
  const fScore = Array.from({ length: rows }, () => Array(cols).fill(Infinity))
  const prev = Array.from({ length: rows }, () => Array(cols).fill(null))
  const closed = Array.from({ length: rows }, () => Array(cols).fill(false))

  gScore[start.row][start.col] = 0
  fScore[start.row][start.col] = heuristic(start.row, start.col)
  const open = [{ ...start, f: fScore[start.row][start.col] }]

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f)
    const current = open.shift()
    const { row, col } = current

    if (row === end.row && col === end.col) break
    if (closed[row][col]) continue
    closed[row][col] = true

    steps.push({ row, col, type: 'visited' })

    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const nr = row + dr
      const nc = col + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      if (closed[nr][nc] || grid[nr][nc] === 'wall') continue

      const weight = grid[nr][nc] === 'weight' ? 10 : 1
      const tentG = gScore[row][col] + weight

      if (tentG < gScore[nr][nc]) {
        prev[nr][nc] = { row, col }
        gScore[nr][nc] = tentG
        fScore[nr][nc] = tentG + heuristic(nr, nc)
        open.push({ row: nr, col: nc, f: fScore[nr][nc] })
      }
    }
  }

  const path = []
  let current = end
  while (current && prev[current.row][current.col]) {
    path.unshift(current)
    current = prev[current.row][current.col]
  }
  if (current && current.row === start.row && current.col === start.col) {
    path.unshift(start)
  }

  return { steps, path: path.length > 1 ? path : [] }
}

export function bfs(grid, start, end) {
  const steps = []
  const rows = grid.length
  const cols = grid[0].length
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false))
  const prev = Array.from({ length: rows }, () => Array(cols).fill(null))

  const queue = [start]
  visited[start.row][start.col] = true

  while (queue.length > 0) {
    const { row, col } = queue.shift()

    if (row === end.row && col === end.col) break

    steps.push({ row, col, type: 'visited' })

    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const nr = row + dr
      const nc = col + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      if (visited[nr][nc] || grid[nr][nc] === 'wall') continue

      visited[nr][nc] = true
      prev[nr][nc] = { row, col }
      queue.push({ row: nr, col: nc })
    }
  }

  const path = []
  let current = end
  while (current && prev[current.row][current.col]) {
    path.unshift(current)
    current = prev[current.row][current.col]
  }
  if (current && current.row === start.row && current.col === start.col) {
    path.unshift(start)
  }

  return { steps, path: path.length > 1 ? path : [] }
}

export function dfs(grid, start, end) {
  const steps = []
  const rows = grid.length
  const cols = grid[0].length
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false))
  const prev = Array.from({ length: rows }, () => Array(cols).fill(null))

  const stack = [start]

  while (stack.length > 0) {
    const { row, col } = stack.pop()

    if (visited[row][col]) continue
    visited[row][col] = true

    if (row === end.row && col === end.col) break

    steps.push({ row, col, type: 'visited' })

    for (const [dr, dc] of [[0, -1], [-1, 0], [0, 1], [1, 0]]) {
      const nr = row + dr
      const nc = col + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      if (visited[nr][nc] || grid[nr][nc] === 'wall') continue

      prev[nr][nc] = { row, col }
      stack.push({ row: nr, col: nc })
    }
  }

  const path = []
  let current = end
  while (current && prev[current.row][current.col]) {
    path.unshift(current)
    current = prev[current.row][current.col]
  }
  if (current && current.row === start.row && current.col === start.col) {
    path.unshift(start)
  }

  return { steps, path: path.length > 1 ? path : [] }
}

export function generateMaze(rows, cols) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill('wall'))

  function carve(r, c) {
    grid[r][c] = 'empty'
    const dirs = [[0, 2], [2, 0], [0, -2], [-2, 0]].sort(() => Math.random() - 0.5)

    for (const [dr, dc] of dirs) {
      const nr = r + dr
      const nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 'wall') {
        grid[r + dr / 2][c + dc / 2] = 'empty'
        carve(nr, nc)
      }
    }
  }

  carve(1, 1)
  return grid
}
