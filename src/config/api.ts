/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
const API_BASE_URL = 'https://monitoramento.top/api';

export const API_CONFIG = {
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
};

export const API_ENDPOINTS = {
  session: '/session',
  devices: '/devices',
  positions: '/positions',
  logout: '/session',
  commands: '/commands/send',
  reportsRoute: '/reports/route',
  reportsSummary: '/reports/summary',
};
