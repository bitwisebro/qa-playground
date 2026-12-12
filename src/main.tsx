import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles/index.css'

const container = document.getElementById('root')

if (container === null) {
  throw new Error('Root container #root is missing from index.html')
}

/*
 * StrictMode is intentionally not enabled: its development-only double render
 * makes effect timing harder to reason about, and this site is a fixture whose
 * timing is part of the contract.
 */
createRoot(container).render(<App />)
