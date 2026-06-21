import { useState, useRef, useCallback, useEffect } from 'react'
import { bubbleSort, selectionSort, insertionSort, mergeSort, quickSort } from '../algorithms/sorting'

const ALGORITHMS = {
  bubble: { name: 'Bubble Sort', fn: bubbleSort, complexity: 'O(n²)', desc: 'Repeatedly swaps adjacent elements. Simple but slow.' },
  selection: { name: 'Selection Sort', fn: selectionSort, complexity: 'O(n²)', desc: 'Finds minimum and places it at the front each pass.' },
  insertion: { name: 'Insertion Sort', fn: insertionSort, complexity: 'O(n²)', desc: 'Builds sorted array one element at a time. Great for nearly sorted data.' },
  merge: { name: 'Merge Sort', fn: mergeSort, complexity: 'O(n log n)', desc: 'Divide and conquer. Consistent O(n log n) performance.' },
  quick: { name: 'Quick Sort', fn: quickSort, complexity: 'O(n log n)', desc: 'Partition-based. Fastest in practice for most inputs.' },
}

function generateArray(size) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10)
}

export default function SortingVisualizer() {
  const [size, setSize] = useState(50)
  const [array, setArray] = useState(() => generateArray(50))
  const [algorithm, setAlgorithm] = useState('quick')
  const [speed, setSpeed] = useState(8)
  const [isRunning, setIsRunning] = useState(false)
  const [comparing, setComparing] = useState([])
  const [swapped, setSwapped] = useState([])
  const [sorted, setSorted] = useState([])
  const [pivot, setPivot] = useState(null)
  const [stats, setStats] = useState(null)
  const [stepCount, setStepCount] = useState(0)
  const [totalSteps, setTotalSteps] = useState(0)
  const animRef = useRef(null)

  const resetVis = useCallback(() => {
    setComparing([])
    setSwapped([])
    setSorted([])
    setPivot(null)
    setStats(null)
    setStepCount(0)
    setTotalSteps(0)
    if (animRef.current) {
      animRef.current.forEach(clearTimeout)
      animRef.current = null
    }
  }, [])

  const handleNewArray = useCallback(() => {
    resetVis()
    setArray(generateArray(size))
    setIsRunning(false)
  }, [size, resetVis])

  const handleSizeChange = (newSize) => {
    setSize(newSize)
    resetVis()
    setArray(generateArray(newSize))
    setIsRunning(false)
  }

  const visualize = useCallback(() => {
    resetVis()
    setIsRunning(true)

    const algo = ALGORITHMS[algorithm]
    const startTime = performance.now()
    const steps = algo.fn([...array])
    const endTime = performance.now()

    setTotalSteps(steps.length)
    const timeouts = []
    const delay = Math.max(1, 100 - speed * 10)

    steps.forEach((step, i) => {
      timeouts.push(setTimeout(() => {
        setArray(step.array)
        setComparing(step.comparing || [])
        setSwapped(step.swapped || [])
        setSorted(step.sorted || [])
        setPivot(step.pivot ?? null)
        setStepCount(i + 1)

        if (i === steps.length - 1) {
          setIsRunning(false)
          setStats({
            algorithm: algo.name,
            complexity: algo.complexity,
            steps: steps.length,
            time: (endTime - startTime).toFixed(2),
            arraySize: array.length,
          })
        }
      }, i * delay))
    })

    animRef.current = timeouts
  }, [algorithm, array, speed, resetVis])

  useEffect(() => {
    return () => {
      if (animRef.current) animRef.current.forEach(clearTimeout)
    }
  }, [])

  const getBarColor = (index) => {
    if (sorted.includes(index)) return 'var(--success)'
    if (swapped.includes(index)) return 'var(--danger)'
    if (comparing.includes(index)) return 'var(--warning)'
    if (index === pivot) return 'var(--pink)'
    return 'var(--accent)'
  }

  const maxVal = Math.max(...array)

  return (
    <div className="sorting">
      <div className="controls">
        <div className="control-group">
          <label>Algorithm</label>
          <select value={algorithm} onChange={e => setAlgorithm(e.target.value)} disabled={isRunning}>
            {Object.entries(ALGORITHMS).map(([key, val]) => (
              <option key={key} value={key}>{val.name} — {val.complexity}</option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label>Array Size: {size}</label>
          <input
            type="range"
            min="10"
            max="150"
            value={size}
            onChange={e => handleSizeChange(+e.target.value)}
            disabled={isRunning}
          />
        </div>

        <div className="control-group">
          <label>Speed: {speed}x</label>
          <input type="range" min="1" max="10" value={speed} onChange={e => setSpeed(+e.target.value)} />
        </div>

        <div className="control-actions">
          <button className="btn btn-primary" onClick={visualize} disabled={isRunning}>
            {isRunning ? 'Sorting...' : 'Sort'}
          </button>
          <button className="btn btn-secondary" onClick={handleNewArray} disabled={isRunning}>
            New Array
          </button>
        </div>
      </div>

      <div className="algo-desc">
        <span className="algo-desc-label">{ALGORITHMS[algorithm].name}:</span> {ALGORITHMS[algorithm].desc}
        <span className="complexity-badge">{ALGORITHMS[algorithm].complexity}</span>
      </div>

      {isRunning && totalSteps > 0 && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${(stepCount / totalSteps) * 100}%` }} />
          <span className="progress-text">{stepCount} / {totalSteps} operations</span>
        </div>
      )}

      {stats && (
        <div className="stats-bar">
          <span>✓ Sorted!</span>
          <span>Algorithm: <strong>{stats.algorithm}</strong></span>
          <span>Operations: <strong>{stats.steps}</strong></span>
          <span>Compute: <strong>{stats.time}ms</strong></span>
          <span>Size: <strong>{stats.arraySize}</strong></span>
        </div>
      )}

      <div className="bars-container">
        <div className="bars">
          {array.map((val, i) => (
            <div
              key={i}
              className="bar"
              style={{
                height: `${(val / maxVal) * 100}%`,
                background: getBarColor(i),
                width: `${100 / array.length}%`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="legend">
        <span><span className="legend-box" style={{ background: 'var(--accent)' }} /> Unsorted</span>
        <span><span className="legend-box" style={{ background: 'var(--warning)' }} /> Comparing</span>
        <span><span className="legend-box" style={{ background: 'var(--danger)' }} /> Swapping</span>
        <span><span className="legend-box" style={{ background: 'var(--pink)' }} /> Pivot</span>
        <span><span className="legend-box" style={{ background: 'var(--success)' }} /> Sorted</span>
      </div>

      <style>{`
        .sorting { display: flex; flex-direction: column; gap: 16px; }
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

        .algo-desc {
          font-size: 13px;
          color: var(--text-muted);
          padding: 8px 12px;
          background: rgba(99, 102, 241, 0.05);
          border-radius: 8px;
          border-left: 3px solid var(--accent);
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .algo-desc-label { color: var(--accent); font-weight: 600; }
        .complexity-badge {
          margin-left: auto;
          padding: 3px 10px;
          background: rgba(99, 102, 241, 0.15);
          border-radius: 20px;
          font-family: var(--mono);
          font-size: 12px;
          color: var(--accent);
        }

        .progress-bar {
          position: relative;
          height: 28px;
          background: var(--bg-card);
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid var(--border);
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--accent), var(--cyan));
          transition: width 0.1s linear;
          opacity: 0.3;
        }
        .progress-text {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-family: var(--mono);
          color: var(--text-muted);
        }

        .stats-bar {
          display: flex;
          gap: 24px;
          padding: 10px 16px;
          background: rgba(16, 185, 129, 0.08);
          border: 1px solid rgba(16, 185, 129, 0.2);
          border-radius: 8px;
          font-size: 13px;
          color: var(--success);
          flex-wrap: wrap;
        }
        .stats-bar strong { color: var(--text); }

        .bars-container {
          background: var(--bg-secondary);
          border-radius: var(--radius);
          border: 1px solid var(--border);
          padding: 24px 16px 16px;
          height: 400px;
          display: flex;
          align-items: flex-end;
        }
        .bars {
          display: flex;
          align-items: flex-end;
          height: 100%;
          width: 100%;
          gap: 1px;
        }
        .bar {
          border-radius: 2px 2px 0 0;
          transition: height 0.05s ease, background 0.15s ease;
          min-width: 2px;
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

        @media (max-width: 768px) {
          .controls { flex-direction: column; align-items: stretch; }
          .control-actions { margin-left: 0; }
          .bars-container { height: 300px; }
        }
      `}</style>
    </div>
  )
}
