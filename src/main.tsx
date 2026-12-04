import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import RecipientLinkGenerator from './components/RecipientLinkGenerator/RecipientLinkGenerator';
import './styles/globals.css';

const isLinkGenerator = window.location.pathname.replace(/\/$/, '') === '/tao-link';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{isLinkGenerator ? <RecipientLinkGenerator /> : <App />}</React.StrictMode>,
);
