import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './app/App.jsx';
import { useUi } from './store/ui.js';
import { useSession } from './store/session.js';
import { initNative } from './native/init.js';

useUi.getState().init();
useSession.getState().init();
initNative();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
