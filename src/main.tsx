import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import './styles/theme.css'
import './styles/app.css'
import './styles/store.css'
import './styles/browse.css'
import './styles/detail.css'
import './styles/history.css'
import './styles/stats.css'
import './styles/achievements.css'
import './styles/covers.css'
import './styles/lists.css'
import './styles/dialog.css'
import './styles/bone.css'
import './styles/settle.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
