/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Map } from './Map';
import { Reports } from './Reports';
import { traccarService } from '../services/traccarService';
import type { Device, Position, User } from '../types';
import { Loader2, AlertCircle } from 'lucide-react';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [allDevices, setAllDevices] = useState<Device[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCommandLoading, setIsCommandLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState<'map' | 'reports'>('map');

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [devicesData, positionsData] = await Promise.all([
        traccarService.getDevices(),
        traccarService.getPositions(),
      ]);

      setAllDevices(devicesData);
      setPositions(positionsData);
    } catch (err) {
      setError('Erro ao carregar dados. Verifique sua conexão.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      traccarService.getPositions().then(setPositions).catch(console.error);
    }, 10000);

    return () => clearInterval(interval);
  }, [loadData]);

  const handleLogout = async () => {
    try {
      await traccarService.logout();
    } catch (err) {
      console.error('Erro ao fazer logout:', err);
    } finally {
      onLogout();
    }
  };

  const handleSendCommand = async (deviceId: number, type: 'engineStop' | 'engineResume') => {
    const actionText = type === 'engineStop' ? 'bloquear' : 'desbloquear';
    if (!window.confirm(`Tem certeza que deseja ${actionText} este veículo?`)) {
      return;
    }

    setIsCommandLoading(true);
    try {
      await traccarService.sendCommand({ deviceId, type });
      alert(`Comando de ${actionText} enviado com sucesso!`);
      await loadData();
    } catch (err) {
      console.error('Erro ao enviar comando:', err);
      alert('Falha ao enviar comando. Verifique o console para mais detalhes.');
    } finally {
      setIsCommandLoading(false);
    }
  };

  const handleSelectDevice = (device: Device) => {
    setSelectedDevice(device);
    setSearchQuery('');
    setIsSidebarOpen(false);
    setCurrentView('map'); // Sempre volta para o mapa ao selecionar um dispositivo
  };

  const filteredDevices = useMemo(() => {
    if (!searchQuery) {
      return allDevices;
    }
    return allDevices.filter(device =>
      device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.uniqueId.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [allDevices, searchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Erro ao carregar</h2>
          <p className="text-slate-600 mb-4">{error}</p>
          <button
            onClick={loadData}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-50">
      <Header
        user={user}
        onLogout={handleLogout}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredDevices={searchQuery ? filteredDevices : []}
        onSelectDevice={handleSelectDevice}
      />
      
      <div className="flex-1 flex overflow-hidden relative">
        {isSidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-10"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
        
        <Sidebar
          devices={filteredDevices}
          selectedDevice={selectedDevice}
          onSelectDevice={handleSelectDevice}
          isOpen={isSidebarOpen}
          currentView={currentView}
          onSetView={setCurrentView}
        />
        
        <main className="flex-1 relative overflow-y-auto">
          {currentView === 'map' && (
            <Map
              positions={positions}
              devices={allDevices}
              selectedDevice={selectedDevice}
              onSendCommand={handleSendCommand}
              isCommandLoading={isCommandLoading}
            />
          )}
          {currentView === 'reports' && (
            <Reports allDevices={allDevices} />
          )}
        </main>
      </div>
    </div>
  );
};
