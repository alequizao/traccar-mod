/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
import axios from 'axios';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import type { Device, Position, User, Command, SummaryReport } from '../types';

const api = axios.create(API_CONFIG);

// Armazena o token para Basic Auth
let basicAuthToken: string | null = null;

// Interceptador para adicionar o cabeçalho de autorização em todas as requisições
api.interceptors.request.use(config => {
  if (basicAuthToken) {
    config.headers.Authorization = `Basic ${basicAuthToken}`;
  }
  // Desabilitar o envio de cookies, pois estamos usando Basic Auth
  config.withCredentials = false;
  return config;
});

export const traccarService = {
  /**
   * Valida as credenciais do usuário usando Basic Auth.
   * Armazena o token para requisições futuras se for bem-sucedido.
   */
  async login(username: string, password: string): Promise<User> {
    // Cria o token Base64 para o cabeçalho de Basic Authentication
    const token = btoa(`${username}:${password}`);
    basicAuthToken = token;

    try {
      // Faz uma requisição de teste para /api/devices para validar as credenciais.
      // Um status 200 OK significa que a autenticação foi bem-sucedida.
      await api.get(API_ENDPOINTS.devices);

      // Se a requisição for bem-sucedida, as credenciais são válidas.
      // Como a API com Basic Auth não retorna dados do usuário, criamos um objeto de usuário localmente.
      const loggedInUser: User = {
        id: 0, // ID não é fornecido, usamos um valor padrão
        name: username,
        email: '', // Email não é fornecido com este método de login
        administrator: false, // Não podemos determinar isso
        disabled: false,
      };
      return loggedInUser;

    } catch (error) {
      // Se falhar (ex: 401 Unauthorized), limpa o token e lança o erro.
      basicAuthToken = null;
      console.error("Login failed:", error);
      throw new Error('Authentication failed');
    }
  },

  /**
   * Limpa as credenciais armazenadas.
   */
  logout(): void {
    // Como Basic Auth é stateless, basta limpar o token local.
    basicAuthToken = null;
  },

  /**
   * Obtém a lista de dispositivos. A autenticação é feita pelo interceptador.
   */
  async getDevices(): Promise<Device[]> {
    const response = await api.get(API_ENDPOINTS.devices);
    return response.data;
  },

  /**
   * Obtém as posições mais recentes dos dispositivos.
   */
  async getPositions(deviceIds?: number[]): Promise<Position[]> {
    const params = deviceIds ? { id: deviceIds } : {};
    const response = await api.get(API_ENDPOINTS.positions, { params });
    return response.data;
  },

  /**
   * Envia um comando para um dispositivo.
   */
  async sendCommand(command: Command): Promise<void> {
    const response = await api.post(API_ENDPOINTS.commands, command);
    return response.data;
  },

  /**
   * Obtém o relatório de rotas para um ou mais dispositivos em um período.
   */
  async getRouteReport(deviceIds: number[], from: string, to: string): Promise<Position[]> {
    const response = await api.get(API_ENDPOINTS.reportsRoute, {
      params: { deviceId: deviceIds, from, to },
      paramsSerializer: params => {
        // Serializador customizado para lidar com múltiplos deviceId
        const parts: string[] = [];
        for (const key in params) {
          const value = params[key];
          if (Array.isArray(value)) {
            value.forEach(v => parts.push(`${key}=${encodeURIComponent(v)}`));
          } else {
            parts.push(`${key}=${encodeURIComponent(value)}`);
          }
        }
        return parts.join('&');
      }
    });
    return response.data;
  },

  /**
   * Obtém o relatório de resumo para um ou mais dispositivos em um período.
   */
  async getSummaryReport(deviceIds: number[], from: string, to: string): Promise<SummaryReport[]> {
    const response = await api.get(API_ENDPOINTS.reportsSummary, {
      params: { deviceId: deviceIds, from, to },
       paramsSerializer: params => {
        const parts: string[] = [];
        for (const key in params) {
          const value = params[key];
          if (Array.isArray(value)) {
            value.forEach(v => parts.push(`${key}=${encodeURIComponent(v)}`));
          } else {
            parts.push(`${key}=${encodeURIComponent(value)}`);
          }
        }
        return parts.join('&');
      }
    });
    return response.data;
  },
};
