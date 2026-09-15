/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
import React, { useState, useRef, useEffect } from 'react';
import { MapPin, LogOut, Menu, X, Search } from 'lucide-react';
import type { User, Device } from '../types';

const getDeviceEmoji = (category: string | null): string => {
  if (!category) return '🛰️';
  switch (category.toLowerCase()) {
    case 'car': return '🚗';
    case 'motorcycle': return '🏍️';
    case 'truck': return '🚚';
    case 'bus': return '🚌';
    case 'bicycle': return '🚲';
    default: return '🛰️';
  }
};

interface HeaderProps {
  user: User;
  onLogout: () => void;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredDevices: Device[];
  onSelectDevice: (device: Device) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  user, 
  onLogout, 
  onToggleSidebar, 
  isSidebarOpen,
  searchQuery,
  setSearchQuery,
  filteredDevices,
  onSelectDevice
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30 gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
          aria-label="Toggle menu"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        
        <div className="hidden sm:flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Monitoramento</h1>
        </div>
      </div>

      {/* Barra de Busca Global */}
      <div className="flex-1 max-w-xl relative" ref={searchRef}>
        <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 z-10" />
        <input
          type="text"
          placeholder="Buscar por nome ou IMEI..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsSearchFocused(true)}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-slate-50"
        />
        {isSearchFocused && searchQuery && (
          <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden max-h-80 overflow-y-auto custom-scrollbar">
            {filteredDevices.length > 0 ? (
              <ul>
                {filteredDevices.map(device => (
                  <li key={device.id}>
                    <button
                      onClick={() => {
                        onSelectDevice(device);
                        setIsSearchFocused(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-center gap-3"
                    >
                      <span className="text-2xl">{getDeviceEmoji(device.category)}</span>
                      <div>
                        <p className="font-medium text-slate-800">{device.name}</p>
                        <p className="text-xs text-slate-500">IMEI: {device.uniqueId}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4 text-center text-slate-500">
                Nenhum veículo encontrado.
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-900">{user.name}</p>
          </div>
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
            {user.name.charAt(0).toUpperCase()}
          </div>
        </div>
        
        <button
          onClick={onLogout}
          className="p-2 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-lg transition-colors"
          title="Sair"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
