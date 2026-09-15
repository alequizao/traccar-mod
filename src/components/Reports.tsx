/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
import React, { useState, useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { traccarService } from '../services/traccarService';
import type { Device, Position, SummaryReport } from '../types';
import { Loader2, AlertTriangle, FileSearch, Play, Flag, ChevronsRight } from 'lucide-react';

// --- Helper Functions & Components ---

const getISODateTime = (date: Date) => {
  return new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString();
};

const knotToKmh = (knots: number) => (knots * 1.852).toFixed(1);
const metersToKm = (meters: number) => (meters / 1000).toFixed(2);

const startIcon = L.divIcon({
  html: `<div class="bg-green-500 p-2 rounded-full border-2 border-white shadow-md"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg></div>`,
  className: 'bg-transparent border-none',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const endIcon = L.divIcon({
  html: `<div class="bg-red-500 p-2 rounded-full border-2 border-white shadow-md"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg></div>`,
  className: 'bg-transparent border-none',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const RouteMapUpdater: React.FC<{ positions: Position[] }> = ({ positions }) => {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions.map(p => [p.latitude, p.longitude]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [positions, map]);
  return null;
};


// --- Main Reports Component ---

export const Reports: React.FC<{ allDevices: Device[] }> = ({ allDevices }) => {
  const [reportType, setReportType] = useState<'route' | 'summary'>('route');
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<number[]>([]);
  const [fromDate, setFromDate] = useState(getISODateTime(new Date(Date.now() - 24 * 60 * 60 * 1000)).slice(0, 16));
  const [toDate, setToDate] = useState(getISODateTime(new Date()).slice(0, 16));
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<Position[] | SummaryReport[] | null>(null);

  const handleDeviceSelection = (deviceId: number) => {
    setSelectedDeviceIds(prev =>
      prev.includes(deviceId) ? prev.filter(id => id !== deviceId) : [...prev, deviceId]
    );
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDeviceIds.length === 0) {
      setError('Por favor, selecione pelo menos um dispositivo.');
      return;
    }
    setError(null);
    setLoading(true);
    setReportData(null);

    try {
      const fromUTC = new Date(fromDate).toISOString();
      const toUTC = new Date(toDate).toISOString();

      if (reportType === 'route') {
        const data = await traccarService.getRouteReport(selectedDeviceIds, fromUTC, toUTC);
        setReportData(data);
      } else if (reportType === 'summary') {
        const data = await traccarService.getSummaryReport(selectedDeviceIds, fromUTC, toUTC);
        setReportData(data);
      }
    } catch (err) {
      console.error(err);
      setError('Falha ao gerar o relatório. Verifique o console para mais detalhes.');
    } finally {
      setLoading(false);
    }
  };

  const deviceNameMap = useMemo(() => {
    return allDevices.reduce((acc, device) => {
      acc[device.id] = device.name;
      return acc;
    }, {} as Record<number, string>);
  }, [allDevices]);

  return (
    <div className="h-full bg-slate-100 p-4 md:p-6 lg:p-8 space-y-6">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Relatórios</h1>
        <p className="text-slate-600 mt-1">Analise o histórico de seus dispositivos.</p>
      </header>

      {/* Formulário de Geração */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Tipo de Relatório */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Tipo de Relatório</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as 'route' | 'summary')}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="route">Relatório de Rota</option>
                <option value="summary">Relatório de Resumo</option>
              </select>
            </div>

            {/* Período */}
            <div>
              <label htmlFor="fromDate" className="block text-sm font-medium text-slate-700 mb-2">De</label>
              <input type="datetime-local" id="fromDate" value={fromDate} onChange={e => setFromDate(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label htmlFor="toDate" className="block text-sm font-medium text-slate-700 mb-2">Até</label>
              <input type="datetime-local" id="toDate" value={toDate} onChange={e => setToDate(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>

            {/* Botão Gerar */}
            <div className="md:col-start-2 lg:col-start-4 self-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ChevronsRight className="w-5 h-5" />}
                Gerar Relatório
              </button>
            </div>
          </div>

          {/* Seleção de Dispositivos */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Dispositivos</label>
            <div className="max-h-40 overflow-y-auto border border-slate-300 rounded-md p-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 custom-scrollbar">
              {allDevices.map(device => (
                <label key={device.id} className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${selectedDeviceIds.includes(device.id) ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                  <input
                    type="checkbox"
                    checked={selectedDeviceIds.includes(device.id)}
                    onChange={() => handleDeviceSelection(device.id)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-slate-800">{device.name}</span>
                </label>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        </form>
      </div>

      {/* Área de Resultados */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 min-h-[400px] flex items-center justify-center">
        {loading && <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />}
        {!loading && !reportData && (
          <div className="text-center text-slate-500">
            <FileSearch className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium">Aguardando geração de relatório</h3>
            <p className="text-sm">Preencha o formulário acima para começar.</p>
          </div>
        )}
        {!loading && reportData && reportData.length === 0 && (
          <div className="text-center text-slate-500">
            <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-amber-500" />
            <h3 className="text-lg font-medium">Nenhum dado encontrado</h3>
            <p className="text-sm">Não há dados para os dispositivos e período selecionados.</p>
          </div>
        )}
        {!loading && reportData && reportData.length > 0 && (
          <>
            {reportType === 'route' && <RouteReportDisplay positions={reportData as Position[]} />}
            {reportType === 'summary' && <SummaryReportDisplay summary={reportData as SummaryReport[]} deviceNameMap={deviceNameMap} />}
          </>
        )}
      </div>
    </div>
  );
};

// --- Componentes de Display de Relatório ---

const RouteReportDisplay: React.FC<{ positions: Position[] }> = ({ positions }) => {
  // Filtra posições para garantir que tenham coordenadas válidas
  const validPositions = positions.filter(
    p => typeof p.latitude === 'number' && typeof p.longitude === 'number'
  );

  if (validPositions.length === 0) {
    return (
      <div className="text-center text-slate-500">
        <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-amber-500" />
        <h3 className="text-lg font-medium">Dados de Rota Inválidos</h3>
        <p className="text-sm">O relatório não contém pontos de GPS válidos para desenhar a rota.</p>
      </div>
    );
  }

  const routePoints = validPositions.map(p => [p.latitude, p.longitude] as [number, number]);

  return (
    <div className="w-full h-[60vh] rounded-lg overflow-hidden">
      <MapContainer center={routePoints[0]} zoom={13} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Polyline positions={routePoints} color="blue" weight={5} />
        <Marker key="route-start" position={routePoints[0]} icon={startIcon} />
        <Marker key="route-end" position={routePoints[routePoints.length - 1]} icon={endIcon} />
        <RouteMapUpdater positions={validPositions} />
      </MapContainer>
    </div>
  );
};

const SummaryReportDisplay: React.FC<{ summary: SummaryReport[], deviceNameMap: Record<number, string> }> = ({ summary, deviceNameMap }) => {
  return (
    <div className="w-full">
      <h2 className="text-xl font-bold text-slate-800 mb-4">Relatório de Resumo</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Dispositivo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Distância</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Vel. Média</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Vel. Máxima</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {summary.map(item => (
              <tr key={item.deviceId}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{deviceNameMap[item.deviceId] || item.deviceId}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{metersToKm(item.distance)} km</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{knotToKmh(item.averageSpeed)} km/h</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{knotToKmh(item.maxSpeed)} km/h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
