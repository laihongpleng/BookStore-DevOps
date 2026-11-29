import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// import './index.css'

import App from './App.jsx'
import { Provider } from 'react-redux';
import { storeData } from './stores/store.js';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { AuthProvider } from "./contexts/AuthContext";
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
    {/* <App /> */}
     <Provider store={storeData}>
       <App />
    </Provider>
    </AuthProvider>
  </StrictMode>,
)
