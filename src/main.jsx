import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CatalogProvider from './context/CatalogProvider.jsx'
import CartProvider from './context/CartProvider.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CatalogProvider>
      <CartProvider>
        <App />
      </CartProvider>
    </CatalogProvider>
  </StrictMode>,
)
