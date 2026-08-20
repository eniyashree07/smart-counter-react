import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  const increase = () => setCount(count + 1)

  const decrease = () => {
    if (count > 0) setCount(count - 1)
  }

  const reset = () => setCount(0)

  const displayValue = String(count).padStart(2, '0')

  return (
    <div className="luxury-bg">
      <div className="ambient-glow" />

      <div className="card">
        <p className="card-label">REACT &bull; USESTATE</p>
        <h1 className="card-title">Luxury Counter</h1>
        <p className="card-subtitle">A simple counter powered by React Hooks</p>

        <div className="counter-section">
          <div className="counter-value" key={count}>
            {displayValue}
          </div>
          <p className="counter-label">CURRENT VALUE</p>
        </div>

        <div className="button-group">
          <button className="btn btn-decrease" onClick={decrease}>
            &minus;&ensp;Decrease
          </button>
          <button className="btn btn-reset" onClick={reset}>
            Reset
          </button>
          <button className="btn btn-increase" onClick={increase}>
            +&ensp;Increase
          </button>
        </div>
      </div>

      <p className="footer">Built with React Hooks</p>
    </div>
  )
}

export default App
