import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

import { AuthProvider } from '@/modules/auth/context/AuthContext.jsx';
import { FollowProvider } from '@/modules/following/context/FollowContext.jsx';
import { InventoryProvider } from '@/modules/inventory/context/InventoryContext.jsx';
import { CartProvider } from '@/modules/cart/context/CartContext.jsx';
import { purgeLegacyStorage } from '@/shared/utils/storage.js';

purgeLegacyStorage();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <FollowProvider>
          <InventoryProvider>
            <CartProvider>
              <App />
            </CartProvider>
          </InventoryProvider>
        </FollowProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)