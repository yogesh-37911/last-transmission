import React from 'react';
import ReactDOM from 'react-dom/client';
import MysteryGame from './MysteryGame';
import './styles.css';
import './mystery.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MysteryGame />
  </React.StrictMode>,
);

