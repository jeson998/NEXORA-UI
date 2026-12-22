import React from 'react';
import ReactDOM from 'react-dom/client';
import '../../src/styles/tokens.css';
import '../../src/styles/nexora-ui.css';
import { ToastProvider } from '../../src';
import { App } from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </React.StrictMode>,
);
