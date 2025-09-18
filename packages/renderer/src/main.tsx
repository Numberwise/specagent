import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import '@mantine/core/styles.css';
import './styles/global.css';
import './mock-api'; // Load mock API for development

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
