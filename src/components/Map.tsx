/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Position, Device } from '../types';
import { Lock, Unlock, Loader2, GaugeCircle, Mountain, MapPin, Clock, Signpost } from 'lucide-react';

// --- Leaflet Icon Setup ---
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const getVehicleIcon = (name: string, category: string | null, isSelected: boolean) => {
  const getEmoji = () => {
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

  const emoji = getEmoji();
  const emojiSize = isSelected ? '2.5rem' : '2rem';
  const yAnchor = isSelected ? 65 : 55;

  const nameTagStyle = `
    background-color: ${isSelected ? 'rgba(37, 99, 235, 0.9)' : 'rgba(15, 23, 42, 0.8)'};
    color: white;
    font-size: 0.7rem;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.25);
    white-space: nowrap;
    margin-bottom: 4px;
  `;

  const emojiStyle = `
    font-size: ${emojiSize};
    text-shadow: 0 2px 5px rgba(0,0,0,0.4);
    line-height: 1;
  `;

  const containerHtml = `
    <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
      <div style="${nameTagStyle}">${name}</div>
      <div style="${emojiStyle}">${emoji}</div>
    </div>
  `;

  return L.divIcon({
    html: containerHtml,
    className: 'bg-transparent border-none',
    iconSize: [120, yAnchor],
    iconAnchor: [60, yAnchor],
    popupAnchor: [0, -yAnchor + 10],
  });
};


// --- Components ---
interface MapProps {
  positions: Position[];
  devices: Device[];
  selectedDevice: Device | null;
  onSendCommand: (deviceId: number, type: 'engineStop' | 'engineResume') => void;
  isCommandLoading: boolean;
}

const MapUpdater: React.FC<{ position: Position | null }> = ({ position }) => {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView([position.latitude, position.longitude], map.getZoom() < 13 ? 15 : map.getZoom(), {
        animate: true,
        pan: { duration: 0.5 },
      });
    }
  }, [position, map]);

  return null;
};

export const Map: React.FC<MapProps> = ({ positions, devices, selectedDevice, onSendCommand, isCommandLoading }) => {
  const selectedPosition = selectedDevice
    ? positions.find(p => p.deviceId === selectedDevice.id)
    : null;

  const defaultCenter: [number, number] = [-14.235, -51.9253];
  const center: [number, number] = selectedPosition
    ? [selectedPosition.latitude, selectedPosition.longitude]
    : positions.length > 0
    ? [positions[0].latitude, positions[0].longitude]
    : defaultCenter;

  return (
    <div className="h-full w-full relative">
      <MapContainer center={center} zoom={5} className="h-full w-full" zoomControl={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {positions.map((position) => {
          const device = devices.find(d => d.id === position.deviceId);
          if (!device) return null;

          return (
            <Marker
              key={position.id}
              position={[position.latitude, position.longitude]}
              icon={getVehicleIcon(device.name, device.category, selectedDevice?.id === device.id)}
            >
              <Popup>
                <div className="text-sm">
                  <h3 className="font-bold mb-1">{device.name}</h3>
                  <p className="text-xs text-slate-600">Velocidade: {position.speed.toFixed(1)} km/h</p>
                  <p className="text-xs text-slate-600">Última atualização: {new Date(position.deviceTime).toLocaleString('pt-BR')}</p>
                </div>
              </Popup>
            </Marker>
          );
        })}

        <MapUpdater position={selectedPosition} />
      </MapContainer>

      {selectedDevice && selectedPosition && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 bg-white/95 backdrop-blur-md rounded-xl shadow-lg p-4 z-10 max-w-sm sm:max-w-xs w-auto border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-3">{selectedDevice.name}</h3>
          
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4">
            <InfoItem icon={GaugeCircle} label="Velocidade" value={`${selectedPosition.speed.toFixed(1)} km/h`} />
            <InfoItem icon={Mountain} label="Altitude" value={`${selectedPosition.altitude.toFixed(1)} m`} />
            
            {selectedPosition.address && (
              <InfoItem icon={Signpost} label="Endereço" value={selectedPosition.address} colSpan={2} />
            )}

            <InfoItem icon={MapPin} label="Coordenadas" value={`${selectedPosition.latitude.toFixed(4)}, ${selectedPosition.longitude.toFixed(4)}`} colSpan={2} />
            <InfoItem icon={Clock} label="Atualizado" value={new Date(selectedPosition.deviceTime).toLocaleString('pt-BR')} colSpan={2} />
          </div>

          <div className="border-t border-slate-200 pt-3">
            <h4 className="text-sm font-medium text-slate-500 mb-2">Status do Veículo</h4>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
              selectedDevice.disabled
                ? 'bg-red-100 text-red-800'
                : 'bg-green-100 text-green-800'
            }`}>
              {selectedDevice.disabled ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              <span>{selectedDevice.disabled ? 'Bloqueado' : 'Desbloqueado'}</span>
            </div>
          </div>
          
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => onSendCommand(selectedDevice.id, 'engineStop')}
              disabled={isCommandLoading || selectedDevice.disabled}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCommandLoading && !selectedDevice.disabled ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              Bloquear
            </button>
            <button
              onClick={() => onSendCommand(selectedDevice.id, 'engineResume')}
              disabled={isCommandLoading || !selectedDevice.disabled}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCommandLoading && selectedDevice.disabled ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unlock className="w-4 h-4" />}
              Desbloquear
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const InfoItem: React.FC<{ icon: React.ElementType, label: string, value: string, colSpan?: number }> = ({ icon: Icon, label, value, colSpan = 1 }) => (
  <div className={`flex items-start gap-2 ${colSpan === 2 ? 'col-span-2' : ''}`}>
    <Icon className="w-4 h-4 text-slate-500 mt-0.5" />
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="font-medium text-slate-800">{value}</p>
    </div>
  </div>
);
