import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { IconContext } from '@phosphor-icons/react';
import './index.css';
import App from './App.tsx';
import { ThemeProvider } from './components/theme/ThemeProvider.tsx';
import { ToastProvider } from './components/feedback/ToastContainer.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IconContext.Provider value={{ weight: 'bold' }}>
      <ThemeProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ThemeProvider>
    </IconContext.Provider>
  </StrictMode>,
);
