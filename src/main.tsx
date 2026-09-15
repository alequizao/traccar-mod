/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// O StrictMode foi removido para corrigir um problema de compatibilidade com a biblioteca de mapa (react-leaflet)
// que causava o erro "Map container is already initialized" em modo de desenvolvimento.
createRoot(document.getElementById('root')!).render(
  <App />
);
