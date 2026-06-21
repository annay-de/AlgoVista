import { useState } from 'react'
import PathfindingVisualizer from './components/PathfindingVisualizer'
import SortingVisualizer from './components/SortingVisualizer'
import './App.css'

function App() {
  const [mode, setMode] = useState('pathfinding')

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <span className="logo-icon">🧠</span>
          <span className="logo-text">AlgoVista</span>
        </div>
        <nav className="nav-tabs">
          <button
            className={`tab ${mode === 'pathfinding' ? 'active' : ''}`}
            onClick={() => setMode('pathfinding')}
          >
            Pathfinding
          </button>
          <button
            className={`tab ${mode === 'sorting' ? 'active' : ''}`}
            onClick={() => setMode('sorting')}
          >
            Sorting
          </button>
        </nav>
        <div className="header-badge">
          <span>Built with React</span>
        </div>
      </header>
      <main className="main">
        {mode === 'pathfinding' ? <PathfindingVisualizer /> : <SortingVisualizer />}
      </main>
    </div>
  )
}

export default App
