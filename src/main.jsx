import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { MarketProvider } from './context/MarketContext.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider><ToastProvider><AuthProvider><MarketProvider><App /></MarketProvider></AuthProvider></ToastProvider></ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
