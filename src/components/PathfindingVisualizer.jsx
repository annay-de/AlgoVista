import { useState, useCallback, useRef, useEffect } from 'react'
import { dijkstra, aStar, bfs, dfs, generateMaze } from '../algorithms/pathfinding'

const ROWS = 25
const COLS = 50
const ALGORITHMS = {
  dijkstra: { name: "Dijkstra's", fn: dijkstra, desc: 'Guarantees shortest path. Explores uniformly in all directions.' },
  aStar: { name: 'A* Search', fn: aStar, desc: 'Uses heuristic to guide search toward the goal. Fastest for most cases.' },
  bfs: { name: 'BFS', fn: bfs, desc: 'Explores level by level. Guarantees shortest path (unweighted).' },
  dfs: { name: 'DFS', fn: dfs, desc: 'Explores as deep as possible first. Does NOT guarantee shortest path.' },
}

function createEmptyGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill('empty'))
}

export default function PathfindingVisualizer() {
  const [grid, setGrid] = useState(createEmptyGrid)
  const [start, setStart] = useState({ row: 12, col: 5 })
  const [end, setEnd] = useState({ row: 12, col: 44 })
  const [algorithm, setAlgorithm] = useState('aStar')
  const [speed, setSpeed] = useState(10)
  const [isRunning, setIsRunning] = useState(false)
  const [visitedCells, setVisitedCells] = useState(new Set())
  const [pathCells, setPathCells] = useState(new Set())
  const [tool, setTool] = useState('wall')
  const [stats, setStats] = useState(null)
  const [mouseDown, setMouseDown] = useState(false)
  const [dragging, setDragging] = useState(null)
  const animRef = useRef(null)

  const clearVisualization = useCallback(() => {
    setVisitedCells(new Set())
    setPathCells(new Set())
    setStats(null)
    if (animRef.current) {
      animRef.current.forEach(clearTimeout)
      animRef.current = null
    }
  }, [])

  const clearGrid = useCallback(() => {
    setGrid(createEmptyGrid())
    clearVisualization()
    setIsRunning(false)
  }, [clearVisualization])

  const handleGenerateMaze = useCallback(() => {
    clearVisualization()
    const maze = generateMaze(ROWS, COLS)
    setGrid(maze)
    setStart({ row: 1, col: 1 })
    setEnd({ row: ROWS - 2, col: COLS - 2 })
  }, [clearVisualization])

  const handleRandomWalls = useCallback(() => {
    clearVisualization()
    const newGrid = createEmptyGrid()
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r === start.row && c === start.col) || (r === end.row && c === end.col)) continue
        if (Math.random() < 0.3) newGrid[r][c] = 'wall'
      }
    }
    setGrid(newGrid)
  }, [start, end, clearVisualization])

  const visualize = useCallback(() => {
    clearVisualization()
    setIsRunning(true)

    const algo = ALGORITHMS[algorithm]
    const startTime = performance.now()
    const { steps, path } = algo.fn(grid, start, end)
    const endTime = performance.now()

    const timeouts = []
    const delay = Math.max(1, 50 - speed * 4)

    steps.forEach((step, i) => {
      timeouts.push(setTimeout(() => {
        setVisitedCells(prev => new Set([...prev, `${step.row}-${step.col}`]))
      }, i * delay))
    })

    const pathStart = steps.length * delay
    path.forEach((cell, i) => {
      timeouts.push(setTimeout(() => {
        setPathCells(prev => new Set([...prev, `${cell.row}-${cell.col}`]))
      }, pathStart + i * (delay * 3)))
    })

    timeouts.push(setTimeout(() => {
      setIsRunning(false)
      setStats({
        algorithm: algo.name,
        nodesVisited: steps.length,
        pathLength: path.length,
        time: (endTime - startTime).toFixed(2),
        found: path.length > 0,
      })
    }, pathStart + path.length * (delay * 3) + 100))

    animRef.current = timeouts
  }, [algorithm, grid, start, end, speed, clearVisualization])

  const handleCellInteraction = useCallback((row, col) => {
    if (isRunning) return
    if (row === start.row && col === start.col) return
    if (row === end.row && col === end.col) return

    clearVisualization()

    if (dragging === 'start') {
      setStart({ row, col })
      return
    }
    if (dragging === 'end') {
      setEnd({ row, col })
      return
    }

    setGrid(prev => {
      const newGrid = prev.map(r => [...r])
      if (tool === 'wall') {
        newGrid[row][col] = newGrid[row][col] === 'wall' ? 'empty' : 'wall'
      } else if (tool === 'weight') {
        newGrid[row][col] = newGrid[row][col] === 'weight' ? 'empty' : 'weight'
      } else if (tool === 'eraser') {
        newGrid[row][col] = 'empty'
      }
      return newGrid
    })
  }, [isRunning, tool, start, end, dragging, clearVisualization])

  const handleMouseDown = (row, col) => {
    if (row === start.row && col === start.col) {
      setDragging('start')
    } else if (row === end.row && col === end.col) {
      setDragging('end')
    } else {
      setMouseDown(true)
      handleCellInteraction(row, col)
    }
  }

  const handleMouseEnter = (row, col) => {
    if (dragging) {
      handleCellInteraction(row, col)
    } else if (mouseDown) {
      handleCellInteraction(row, col)
    }
  }

  const handleMouseUp = () => {
    setMouseDown(false)
    setDragging(null)
  }

  useEffect(() => {
    window.addEventListener('mouseup', handleMouseUp)
    return () => window.removeEventListener('mouseup', handleMouseUp)
  }, [])

  const getCellClass = (row, col) => {
    const key = `${row}-${col}`
    if (row === start.row && col === start.col) return 'cell start'
    if (row === end.row && col === end.col) return 'cell end'
    if (pathCells.has(key)) return 'cell path'
    if (visitedCells.has(key)) return 'cell visited'
    if (grid[row][col] === 'wall') return 'cell wall'
    if (grid[row][col] === 'weight') return 'cell weight'
    return 'cell'
  }

  return (
    <div className="pathfinding">
      <div className="controls">
        <div className="control-group">
          <label>Algorithm</label>
          <select value={algorithm} onChange={e => setAlgorithm(e.target.value)} disabled={isRunning}>
            {Object.entries(ALGORITHMS).map(([key, val]) => (
              <option key={key} value={key}>{val.name}</option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label>Tool</label>
          <div className="tool-btns">
            <button className={`tool-btn ${tool === 'wall' ? 'active' : ''}`} onClick={() => setTool('wall')}>Wall</button>
            <button className={`tool-btn ${tool === 'weight' ? 'active' : ''}`} onClick={() => setTool('weight')}>Weight</button>
            <button className={`tool-btn ${tool === 'eraser' ? 'active' : ''}`} onClick={() => setTool('eraser')}>Eraser</button>
          </div>
        </div>

        <div className="control-group">
          <label>Speed: {speed}x</label>
          <input type="range" min="1" max="12" value={speed} onChange={e => setSpeed(+e.target.value)} />
        </div>

        <div className="control-actions">
          <button className="btn btn-primary" onClick={visualize} disabled={isRunning}>
            {isRunning ? 'Running...' : 'Visualize'}
          </button>
          <button className="btn btn-secondary" onClick={handleGenerateMaze} disabled={isRunning}>Maze</button>
          <button className="btn btn-secondary" onClick={handleRandomWalls} disabled={isRunning}>Random</button>
          <button className="btn btn-ghost" onClick={clearGrid} disabled={isRunning}>Clear</button>
        </div>
      </div>

      <div className="algo-desc">
        <span className="algo-desc-label">{ALGORITHMS[algorithm].name}:</span> {ALGORITHMS[algorithm].desc}
      </div>

      {stats && (
        <div className={`stats-bar ${stats.found ? '' : 'no-path'}`}>
          <span>{stats.found ? '✓ Path found' : '✗ No path exists'}</span>
          <span>Nodes visited: <strong>{stats.nodesVisited}</strong></span>
          <span>Path length: <strong>{stats.pathLength}</strong></span>
          <span>Compute time: <strong>{stats.time}ms</strong></span>
        </div>
      )}

      <div className="grid-container">
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
          onMouseLeave={() => setMouseDown(false)}
        >
          {grid.map((row, r) =>
            row.map((_, c) => (
              <div
                key={`${r}-${c}`}
                className={getCellClass(r, c)}
                onMouseDown={() => handleMouseDown(r, c)}
                onMouseEnter={() => handleMouseEnter(r, c)}
              />
            ))
          )}
        </div>
      </div>

      <div className="legend">
        <span><span className="legend-box start-box" /> Start (drag to move)</span>
        <span><span className="legend-box end-box" /> End (drag to move)</span>
        <span><span className="legend-box wall-box" /> Wall</span>
        <span><span className="legend-box weight-box" /> Weight (10x cost)</span>
        <span><span className="legend-box visited-box" /> Visited</span>
        <span><span className="legend-box path-box" /> Shortest Path</span>
      </div>

      <style>{`
        .pathfinding { display: flex; flex-direction: column; gap: 16px; }
        .controls {
          display: flex;
          align-items: flex-end;
          gap: 24px;
          flex-wrap: wrap;
          padding: 16px 20px;
          background: var(--bg-secondary);
          border-radius: var(--radius);
          border: 1px solid var(--border);
        }
        .control-group { display: flex; flex-direction: column; gap: 6px; }
        .control-group label {
          font-size: 12px;
          font-weight: 500;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .control-group select {
          padding: 8px 12px;
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 8px;
          color: var(--text);
          font-size: 13px;
        }
        .control-group input[type="range"] {
          width: 120px;
          accent-color: var(--accent);
        }
        .tool-btns { display: flex; gap: 4px; }
        .tool-btn {
          padding: 6px 12px;
          font-size: 12px;
          border-radius: 6px;
          background: var(--bg);
          color: var(--text-muted);
          border: 1px solid var(--border);
          transition: all 0.2s;
        }
        .tool-btn.active {
          background: var(--accent);
          color: white;
          border-color: var(--accent);
        }
        .control-actions { display: flex; gap: 8px; margin-left: auto; }
        .btn {
          padding: 8px 16px;
          font-size: 13px;
          font-weight: 500;
          border-radius: 8px;
          transition: all 0.2s;
        }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-primary { background: var(--accent); color: white; }
        .btn-primary:hover:not(:disabled) { background: var(--accent-hover); }
        .btn-secondary { background: var(--bg-card); color: var(--text); border: 1px solid var(--border); }
        .btn-secondary:hover:not(:disabled) { border-color: var(--accent); }
        .btn-ghost { background: transparent; color: var(--text-muted); }
        .btn-ghost:hover:not(:disabled) { color: var(--danger); }

        .algo-desc {
          font-size: 13px;
          color: var(--text-muted);
          padding: 8px 12px;
          background: rgba(99, 102, 241, 0.05);
          border-radius: 8px;
          border-left: 3px solid var(--accent);
        }
        .algo-desc-label { color: var(--accent); font-weight: 600; }

        .stats-bar {
          display: flex;
          gap: 24px;
          padding: 10px 16px;
          background: rgba(16, 185, 129, 0.08);
          border: 1px solid rgba(16, 185, 129, 0.2);
          border-radius: 8px;
          font-size: 13px;
          color: var(--success);
        }
        .stats-bar.no-path {
          background: rgba(239, 68, 68, 0.08);
          border-color: rgba(239, 68, 68, 0.2);
          color: var(--danger);
        }
        .stats-bar strong { color: var(--text); }

        .grid-container {
          overflow-x: auto;
          border-radius: var(--radius);
          border: 1px solid var(--border);
          background: var(--bg-secondary);
          padding: 8px;
        }
        .grid {
          display: grid;
          gap: 1px;
          min-width: fit-content;
          user-select: none;
        }
        .cell {
          width: 100%;
          aspect-ratio: 1;
          min-width: 14px;
          background: var(--bg-card);
          border-radius: 2px;
          transition: background 0.1s;
          cursor: pointer;
        }
        .cell:hover { background: #3a3d4a; }
        .cell.wall { background: #4a4e69; }
        .cell.weight { background: #92400e; }
        .cell.start { background: var(--success); border-radius: 50%; }
        .cell.end { background: var(--danger); border-radius: 50%; }
        .cell.visited {
          background: rgba(99, 102, 241, 0.4);
          animation: visitPulse 0.3s ease-out;
        }
        .cell.path {
          background: var(--warning);
          animation: pathPulse 0.4s ease-out;
          border-radius: 3px;
        }
        @keyframes visitPulse {
          0% { transform: scale(0.3); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pathPulse {
          0% { transform: scale(0.6); }
          50% { transform: scale(1.2); }
          100% { transform: scale(1); }
        }

        .legend {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
          font-size: 12px;
          color: var(--text-muted);
          padding: 8px 0;
        }
        .legend > span { display: flex; align-items: center; gap: 6px; }
        .legend-box {
          width: 14px;
          height: 14px;
          border-radius: 3px;
        }
        .start-box { background: var(--success); border-radius: 50%; }
        .end-box { background: var(--danger); border-radius: 50%; }
        .wall-box { background: #4a4e69; }
        .weight-box { background: #92400e; }
        .visited-box { background: rgba(99, 102, 241, 0.4); }
        .path-box { background: var(--warning); }

        @media (max-width: 768px) {
          .controls { flex-direction: column; align-items: stretch; }
          .control-actions { margin-left: 0; flex-wrap: wrap; }
        }
      `}</style>
    </div>
  )
}
