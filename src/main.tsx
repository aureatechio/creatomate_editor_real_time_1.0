import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Renderizar app apenas em modo desenvolvimento
// Em produção (UMD), o wrapper CreatomateInteractiveEditor controla o render
if (import.meta.env.DEV) {
  const rootElement = document.getElementById('root');

  if (rootElement) {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  }
}
