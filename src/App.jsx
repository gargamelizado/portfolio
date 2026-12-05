/**
 * Raiz da aplicação: apenas delega para o roteador (react-router-dom).
 */
import './App.css';
import { Analytics } from '@vercel/analytics/react';
import Rotas from './router/rotas';

function App() {
  return (
    <>
      <Rotas />
      <Analytics />
    </>
  );
}

export default App;
