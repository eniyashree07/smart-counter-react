import { useState, useEffect, useCallback } from 'react'
import './App.css'

/* ─── LocalStorage helpers ─── */
const STORAGE_KEY = 'smart-counter-data'

const defaults = {
  count: 0,
  step: 1,
  minimum: 0,
  maximum: 100,
  increaseCount: 0,
  decreaseCount: 0,
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return { ...defaults, ...parsed }
    }
  } catch { /* ignore corrupt data */ }
  return { ...defaults }
}

function App() {
  const [count, setCount] = useState(defaults.count)
  const [step, setStep] = useState(defaults.step)
  const [minimum, setMinimum] = useState(defaults.minimum)
  const [maximum, setMaximum] = useState(defaults.maximum)
  const [increaseCount, setIncreaseCount] = useState(defaults.increaseCount)
  const [decreaseCount, setDecreaseCount] = useState(defaults.decreaseCount)

  /* Limit input fields (editable before applying) */
  const [minInput, setMinInput] = useState(String(defaults.minimum))
  const [maxInput, setMaxInput] = useState(String(defaults.maximum))
  const [error, setError] = useState('')

  /* Animation trigger for counter value */
  const [animKey, setAnimKey] = useState(0)

  /* ─── Load saved data on mount ─── */
  useEffect(() => {
    const saved = loadSaved()
    setCount(saved.count)
    setStep(saved.step)
    setMinimum(saved.minimum)
    setMaximum(saved.maximum)
    setIncreaseCount(saved.increaseCount)
    setDecreaseCount(saved.decreaseCount)
    setMinInput(String(saved.minimum))
    setMaxInput(String(saved.maximum))
  }, [])

  /* ─── Save to localStorage whenever state changes ─── */
  useEffect(() => {
    const data = { count, step, minimum, maximum, increaseCount, decreaseCount }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [count, step, minimum, maximum, increaseCount, decreaseCount])

  /* ─── Core counter actions ─── */
  const handleIncrease = useCallback(() => {
    setCount(prev => {
      if (prev >= maximum) return prev
      const next = prev + step
      return next > maximum ? maximum : next
    })
    setIncreaseCount(prev => prev + 1)
    setAnimKey(k => k + 1)
  }, [step, maximum])

  const handleDecrease = useCallback(() => {
    setCount(prev => {
      if (prev <= minimum) return prev
      const next = prev - step
      return next < minimum ? minimum : next
    })
    setDecreaseCount(prev => prev + 1)
    setAnimKey(k => k + 1)
  }, [step, minimum])

  const handleReset = useCallback(() => {
    setCount(defaults.count)
    setIncreaseCount(defaults.increaseCount)
    setDecreaseCount(defaults.decreaseCount)
    setAnimKey(k => k + 1)
  }, [])

  /* ─── Apply limits ─── */
  const handleApplyLimits = () => {
    const minVal = Number(minInput)
    const maxVal = Number(maxInput)

    if (isNaN(minVal) || isNaN(maxVal)) {
      setError('Please enter valid numbers.')
      return
    }
    if (minVal >= maxVal) {
      setError('Minimum must be less than maximum.')
      return
    }
    if (minVal < -1000 || maxVal > 1000) {
      setError('Values must be between -1000 and 1000.')
      return
    }

    setError('')
    setMinimum(minVal)
    setMaximum(maxVal)

    /* Clamp current count within new limits */
    setCount(prev => {
      if (prev < minVal) return minVal
      if (prev > maxVal) return maxVal
      return prev
    })
  }

  /* ─── Clear all saved data ─── */
  const handleClearData = () => {
    localStorage.removeItem(STORAGE_KEY)
    setCount(defaults.count)
    setStep(defaults.step)
    setMinimum(defaults.minimum)
    setMaximum(defaults.maximum)
    setIncreaseCount(defaults.increaseCount)
    setDecreaseCount(defaults.decreaseCount)
    setMinInput(String(defaults.minimum))
    setMaxInput(String(defaults.maximum))
    setError('')
    setAnimKey(k => k + 1)
  }

  /* ─── Keyboard controls ─── */
  useEffect(() => {
    const handleKey = (e) => {
      /* Don't trigger while typing in input fields */
      if (e.target.tagName === 'INPUT') return

      if (e.key === 'ArrowUp') {
        e.preventDefault()
        handleIncrease()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        handleDecrease()
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault()
        handleReset()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleIncrease, handleDecrease, handleReset])

  /* Derived state */
  const atMin = count <= minimum
  const atMax = count >= maximum
  const displayValue = String(count).padStart(2, '0')

  return (
    <div className="luxury-bg">
      <div className="ambient-glow" />

      <div className="card">
        {/* ─── Header ─── */}
        <p className="card-label">REACT &bull; USESTATE</p>
        <h1 className="card-title">Smart Counter</h1>
        <p className="card-subtitle">A modern counter powered by React Hooks</p>

        {/* ─── Counter Display ─── */}
        <div className="counter-section">
          <p className="counter-display-label">CURRENT VALUE</p>
          <div className="counter-value" key={animKey}>
            {displayValue}
          </div>
          {(atMin || atMax) && (
            <p className="limit-msg">
              {atMin && atMax
                ? 'Limits reached'
                : atMin
                  ? 'Minimum limit reached'
                  : 'Maximum limit reached'}
            </p>
          )}
        </div>

        {/* ─── Main Buttons ─── */}
        <div className="button-group">
          <button
            className="btn btn-decrease"
            onClick={handleDecrease}
            disabled={atMin}
          >
            &minus;&ensp;Decrease
          </button>
          <button className="btn btn-reset" onClick={handleReset}>
            Reset
          </button>
          <button
            className="btn btn-increase"
            onClick={handleIncrease}
            disabled={atMax}
          >
            +&ensp;Increase
          </button>
        </div>

        {/* ─── Step Value ─── */}
        <div className="section">
          <p className="section-title">STEP VALUE</p>
          <div className="step-group">
            {[1, 5, 10].map(s => (
              <button
                key={s}
                className={`step-btn ${step === s ? 'active' : ''}`}
                onClick={() => setStep(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* ─── Limit Settings ─── */}
        <div className="section">
          <div className="limit-row">
            <div className="limit-field">
              <p className="section-title">MINIMUM VALUE</p>
              <input
                className="limit-input"
                type="number"
                value={minInput}
                onChange={e => setMinInput(e.target.value)}
              />
            </div>
            <div className="limit-field">
              <p className="section-title">MAXIMUM VALUE</p>
              <input
                className="limit-input"
                type="number"
                value={maxInput}
                onChange={e => setMaxInput(e.target.value)}
              />
            </div>
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button className="btn btn-apply" onClick={handleApplyLimits}>
            Apply Limits
          </button>
        </div>

        {/* ─── Statistics ─── */}
        <div className="stats-section">
          <div className="stat-card">
            <p className="stat-label">CURRENT</p>
            <p className="stat-value">{count}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">INCREASES</p>
            <p className="stat-value">{increaseCount}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">DECREASES</p>
            <p className="stat-value">{decreaseCount}</p>
          </div>
        </div>

        {/* ─── Saved Data Status ─── */}
        <div className="saved-status">
          <span className="saved-dot" />
          <span>Saved Locally</span>
        </div>

        {/* ─── Keyboard Shortcuts ─── */}
        <div className="shortcuts">
          <p className="shortcuts-title">Keyboard Shortcuts</p>
          <div className="shortcut-row">
            <kbd>&uarr;</kbd> <span>Increase</span>
          </div>
          <div className="shortcut-row">
            <kbd>&darr;</kbd> <span>Decrease</span>
          </div>
          <div className="shortcut-row">
            <kbd>R</kbd> <span>Reset</span>
          </div>
        </div>

        {/* ─── Clear Data ─── */}
        <button className="btn btn-clear" onClick={handleClearData}>
          Clear Saved Data
        </button>

        {/* ─── Footer ─── */}
        <p className="footer">Built with React Hooks &bull; useState + useEffect</p>
      </div>
    </div>
  )
}

export default App
