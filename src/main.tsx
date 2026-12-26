import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { FitnessProvider } from './hooks/useFitnessStore';
import './styles/theme.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <FitnessProvider>
        <App />
      </FitnessProvider>
    </AppErrorBoundary>
  </React.StrictMode>
);
