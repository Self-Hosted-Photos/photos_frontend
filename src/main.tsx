import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/variables.css'
import './styles/global.css'
import './styles/components.css'
import './styles/layout.css'
import App from './App'
import { sendLog } from './lib/logClient'

window.onerror = (_message, _source, _line, _col, error) => {
  sendLog('error', String(_message), 'window.onerror', error?.stack)
}

window.onunhandledrejection = (event: PromiseRejectionEvent) => {
  const reason = event.reason
  sendLog(
    'error',
    reason instanceof Error ? reason.message : String(reason),
    'window.onunhandledrejection',
    reason instanceof Error ? reason.stack : undefined,
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
