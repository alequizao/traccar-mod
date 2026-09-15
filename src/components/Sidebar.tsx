/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
import React from 'react';
import { Navigation, Radio, Activity, Map, FileText } from 'lucide-react';
import type { Device } from '../types';

const getDeviceEmoji = (category: string | null): string => {
  if (!category) return '🛰️';
  switch (category.toLowerCase()) {
    case 'car':
      return '🚗';
    case 'motorcycle':
      return '🏍️';
    case 'truck':
      return '🚚';
    case 'bus':
      return '🚌';
    case 'bicycle':
      return '🚲';
    default:
      return '🛰️';
  }
};

interface SidebarProps {
  devices: Device[];
  selectedDevice: Device | null;
  onSelectDevice: (device: Device) => void;
  isOpen: boolean;
  currentView: 'map' | 'reports';
  onSetView: (view: 'map' | 'reports') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ devices, selectedDevice, onSelectDevice, isOpen, currentView, onSetView }) => {
  const onlineDevices = devices.filter(d => d.status === 'online');
  const offlineDevices = devices.filter(d => d.status !== 'online');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'offline':
        return 'bg-red-500';
      default:
        return 'bg-slate-400';
    }
  };

  return (
    <aside
      className={`
        bg-white border-r border-slate-200 flex flex-col w-80 
        fixed lg:relative top-0 left-0 h-screen z-20 transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Navegação Principal */}
      <div className="p-2 border-b border-slate-200">
        <nav className="space-y-1">
          <NavItem icon={Map} label="Mapa" isActive={currentView === 'map'} onClick={() => onSetView('map')} />
          <NavItem icon={FileText} label="Relatórios" isActive={currentView === 'reports'} onClick={() => onSetView('reports')} />
        </nav>
      </div>

      {/* Lista de Dispositivos */}
      <div className="p-4 border-b border-slate-200">
        <h2 className="text-lg font-bold text-slate-800">Dispositivos</h2>
        <div className="mt-2 flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-green-600" />
            <span className="text-slate-600">Online: {onlineDevices.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-red-600" />
            <span className="text-slate-600">Offline: {offlineDevices.length}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {devices.length === 0 && (
           <div className="p-8 text-center text-slate-500">
             <Navigation className="w-12 h-12 mx-auto mb-3 opacity-50" />
             <p>Nenhum veículo na lista.</p>
             <p className="text-xs mt-2">Use a busca no topo para encontrar.</p>
           </div>
        )}

        {onlineDevices.length > 0 && (
          <div className="p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Online</h3>
            <div className="space-y-2">
              {onlineDevices.map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  isSelected={selectedDevice?.id === device.id}
                  onClick={() => onSelectDevice(device)}
                  getStatusColor={getStatusColor}
                />
              ))}
            </div>
          </div>
        )}

        {offlineDevices.length > 0 && (
          <div className="p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Offline</h3>
            <div className="space-y-2">
              {offlineDevices.map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  isSelected={selectedDevice?.id === device.id}
                  onClick={() => onSelectDevice(device)}
                  getStatusColor={getStatusColor}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

const NavItem: React.FC<{ icon: React.ElementType, label: string, isActive: boolean, onClick: () => void }> = ({ icon: Icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-700 hover:bg-slate-100'
    }`}
  >
    <Icon className="w-5 h-5" />
    <span>{label}</span>
  </button>
);

interface DeviceCardProps {
  device: Device;
  isSelected: boolean;
  onClick: () => void;
  getStatusColor: (status: string) => string;
}

const DeviceCard: React.FC<DeviceCardProps> = ({ device, isSelected, onClick, getStatusColor }) => {
  return (
    <button
      onClick={onClick}
      className={`
        w-full p-3 rounded-lg border text-left transition-all
        ${isSelected 
          ? 'bg-blue-50 border-blue-300 shadow-sm' 
          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
        }
      `}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{getDeviceEmoji(device.category)}</span>
          <div>
            <h4 className="font-medium text-slate-900 text-sm">{device.name}</h4>
            <p className="text-xs text-slate-500">IMEI: {device.uniqueId}</p>
          </div>
        </div>
        <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor(device.status)}`}></div>
      </div>
    </button>
  );
};
