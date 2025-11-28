'use client';

import { useLoRaNodeData } from '@/hooks/useData';
import { useState, useMemo, useRef } from 'react';

interface NodeStatusChartProps {
  nodeId: string;
  sensorId?: string;
}

export default function NodeStatusChart({ nodeId, sensorId }: NodeStatusChartProps) {
  const [hours, setHours] = useState(24);
  const { data: nodeData, loading, error } = useLoRaNodeData(nodeId, hours);
  const nowRef = useRef(Date.now()); // Almacenar timestamp inicial en ref para evitar re-renders

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2 text-slate-500">
            <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div>
            <span>Cargando datos...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error || !nodeData) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-center h-64 text-slate-500">
          <div className="text-center">
            <i className="ph ph-chart-line text-3xl mb-2"></i>
            <p>Error al cargar datos del sensor</p>
          </div>
        </div>
      </div>
    );
  }

  // Filtrar datos por sensor si se especifica
  const filteredData = sensorId
    ? nodeData.filter(d => d.sensorId === sensorId)
    : nodeData;

  // Preparar datos para el gráfico simple
  const chartData = filteredData.slice(-20); // Últimos 20 puntos
  const maxValue = Math.max(...chartData.map(d => d.value));
  const minValue = Math.min(...chartData.map(d => d.value));

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-800">
          Historial de Datos del Sensor
        </h3>
        <select
          value={hours}
          onChange={(e) => setHours(parseInt(e.target.value))}
          className="px-3 py-1 border border-slate-300 rounded-lg text-sm"
        >
          <option value={6}>Últimas 6 horas</option>
          <option value={24}>Últimas 24 horas</option>
          <option value={72}>Últimos 3 días</option>
          <option value={168}>Última semana</option>
        </select>
      </div>

      {chartData.length === 0 ? (
        <div className="flex items-center justify-center h-64 text-slate-500">
          <div className="text-center">
            <i className="ph ph-database text-3xl mb-2"></i>
            <p>No hay datos disponibles</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Gráfico simple de barras */}
          <div className="h-64 flex items-end space-x-1">
            {chartData.map((point, index) => {
              const height = ((point.value - minValue) / (maxValue - minValue || 1)) * 100;
              const timestamp = new Date(point.timestamp);
              const isRecent = nowRef.current - timestamp.getTime() < 60 * 60 * 1000; // Última hora

              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div
                    className={`w-full rounded-t transition-all duration-300 ${
                      isRecent ? 'bg-indigo-500' : 'bg-slate-300'
                    }`}
                    style={{ height: `${Math.max(height, 5)}%` }}
                    title={`${point.value.toFixed(2)} ${point.unit} - ${timestamp.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`}
                  ></div>
                  {index % 4 === 0 && (
                    <span className="text-xs text-slate-500 mt-1 transform -rotate-45 origin-top-left">
                      {timestamp.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Información del sensor */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-800">
                {chartData[chartData.length - 1]?.value.toFixed(2)}
              </div>
              <div className="text-sm text-slate-500">
                Valor Actual ({chartData[chartData.length - 1]?.unit})
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {Math.max(...chartData.map(d => d.value)).toFixed(2)}
              </div>
              <div className="text-sm text-slate-500">Máximo</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {(chartData.reduce((sum, d) => sum + d.value, 0) / chartData.length).toFixed(2)}
              </div>
              <div className="text-sm text-slate-500">Promedio</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-800">
                {chartData[chartData.length - 1]?.batteryLevel.toFixed(0)}%
              </div>
              <div className="text-sm text-slate-500">Batería</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}