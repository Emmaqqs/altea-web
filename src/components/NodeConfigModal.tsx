'use client';

import { LoRaNode, SensorConfig } from '@/types';
import { useState, useEffect, useMemo } from 'react';

interface NodeConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (node: Omit<LoRaNode, 'id'> | Partial<LoRaNode>) => void;
  node?: LoRaNode; // Si existe, es edición
  loading?: boolean;
}

export default function NodeConfigModal({ isOpen, onClose, onSave, node, loading }: NodeConfigModalProps) {
  // Calcular formData inicial basado en el node usando useMemo
  const initialFormData = useMemo(() => ({
    position: node?.position || [19.4326, -99.1332] as [number, number], // Centro de CDMX por defecto
    status: node?.status || 'online' as LoRaNode['status'],
    batteryLevel: node?.batteryLevel || 100,
    config: node?.config || {
      threshold: 2.0,
      interval: 15
    }
  }), [node]);

  const [formData, setFormData] = useState(initialFormData);
  const [sensors, setSensors] = useState<SensorConfig[]>(node?.sensors || []);

  // Resetear formData cuando cambia el node
  useEffect(() => {
    setFormData(initialFormData);
    setSensors(node?.sensors || []);
  }, [initialFormData, node?.sensors]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nodeData = {
      ...formData,
      sensors,
      lastSeen: new Date().toISOString()
    };

    onSave(nodeData);
  };

  const addSensor = () => {
    const newSensor: SensorConfig = {
      id: `SENSOR-${Date.now()}`,
      name: '',
      type: 'flood',
      position: formData.position,
      isOnline: true,
      lastReading: {
        value: 0,
        unit: 'metros',
        timestamp: new Date().toISOString()
      },
      thresholds: {
        low: 0.5,
        medium: 1.0,
        high: 2.0,
        critical: 3.0
      },
      batteryLevel: formData.batteryLevel,
      signalStrength: 100
    };
    setSensors([...sensors, newSensor]);
  };

  const updateSensor = (index: number, updates: Partial<SensorConfig>) => {
    const updatedSensors = [...sensors];
    updatedSensors[index] = { ...updatedSensors[index], ...updates };
    setSensors(updatedSensors);
  };

  const removeSensor = (index: number) => {
    setSensors(sensors.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">
              {node ? 'Editar Nodo LoRa' : 'Agregar Nuevo Nodo LoRa'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <i className="ph ph-x text-slate-400"></i>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Configuración Básica */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Estado del Nodo
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as LoRaNode['status'] }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="online">En línea</option>
                <option value="offline">Fuera de línea</option>
                <option value="maintenance">En mantenimiento</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Nivel de Batería (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.batteryLevel}
                onChange={(e) => setFormData(prev => ({ ...prev, batteryLevel: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Configuración Técnica */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Umbral de Alerta
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.config.threshold}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  config: { ...prev.config, threshold: parseFloat(e.target.value) }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Intervalo de Transmisión (minutos)
              </label>
              <input
                type="number"
                min="1"
                value={formData.config.interval}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  config: { ...prev.config, interval: parseInt(e.target.value) }
                }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Ubicación */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Ubicación
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Latitud
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={formData.position[0]}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    position: [parseFloat(e.target.value), prev.position[1]]
                  }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="19.4326"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Longitud
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={formData.position[1]}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    position: [prev.position[0], parseFloat(e.target.value)]
                  }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="-99.1332"
                />
              </div>
            </div>
          </div>

          {/* Sensores */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-medium text-slate-700">
                Sensores Asociados
              </label>
              <button
                type="button"
                onClick={addSensor}
                className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                <i className="ph ph-plus mr-1"></i>
                Agregar Sensor
              </button>
            </div>

            <div className="space-y-3">
              {sensors.map((sensor, index) => (
                <div key={sensor.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Nombre del Sensor
                        </label>
                        <input
                          type="text"
                          value={sensor.name}
                          onChange={(e) => updateSensor(index, { name: e.target.value })}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                          placeholder="Ej: Sensor de Inundación"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Tipo de Sensor
                        </label>
                        <select
                          value={sensor.type}
                          onChange={(e) => updateSensor(index, { type: e.target.value as SensorConfig['type'] })}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                        >
                          <option value="flood">🌊 Inundación</option>
                          <option value="air_quality">💨 Calidad del Aire</option>
                          <option value="earthquake">🌋 Sismógrafo</option>
                          <option value="fire">🔥 Incendio</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSensor(index)}
                      className="ml-2 p-1 text-red-500 hover:text-red-700 transition-colors"
                    >
                      <i className="ph ph-trash text-sm"></i>
                    </button>
                  </div>
                </div>
              ))}

              {sensors.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  <i className="ph ph-gauge text-3xl mb-2"></i>
                  <p>No hay sensores configurados</p>
                </div>
              )}
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Guardando...
                </div>
              ) : (
                node ? 'Actualizar Nodo' : 'Crear Nodo'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}