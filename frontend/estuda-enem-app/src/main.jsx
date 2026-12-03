// Ponto de entrada do React: encontra a área "root" no HTML e inicia a aplicação.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

// StrictMode ajuda a identificar efeitos colaterais durante o desenvolvimento.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
