/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
export interface Device {
  id: number;
  name: string;
  uniqueId: string;
  status: 'online' | 'offline' | 'unknown';
  lastUpdate: string;
  category: string;
  contact?: string;
  model?: string;
  disabled: boolean;
  groupId?: number;
}

export interface Position {
  id: number;
  deviceId: number;
  protocol: string;
  serverTime: string;
  deviceTime: string;
  fixTime: string;
  latitude: number;
  longitude: number;
  altitude: number;
  speed: number;
  course: number;
  address?: string;
  accuracy: number;
  valid: boolean;
  attributes: Record<string, unknown>;
}

export interface User {
  id: number;
  name: string;
  email: string;
  administrator: boolean;
  disabled: boolean;
}

export interface Session {
  user: User;
  token?: string;
}

export interface Command {
  deviceId: number;
  type: 'engineStop' | 'engineResume';
  attributes?: Record<string, unknown>;
}

export interface SummaryReport {
  deviceId: number;
  deviceName: string;
  distance: number;
  averageSpeed: number;
  maxSpeed: number;
  engineHours: number;
}
