"use client";

import { useState } from 'react';

export default function PlansTab() {
  const [active, setActive] = useState<'free' | 'premium' | 'enterprise'>('free');

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mt-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Planes</h3>
          <p className="text-sm text-slate-500">Elige el plan que mejor se adapte a tus necesidades.</p>
        </div>
        <div className="flex space-x-2 bg-slate-50 p-1 rounded-lg">
          <button onClick={() => setActive('free')} className={`px-3 py-1 rounded ${active === 'free' ? 'bg-white shadow' : 'text-slate-600'}`}>
            Gratuito
          </button>
          <button onClick={() => setActive('premium')} className={`px-3 py-1 rounded ${active === 'premium' ? 'bg-white shadow' : 'text-slate-600'}`}>
            Premium
          </button>
          <button onClick={() => setActive('enterprise')} className={`px-3 py-1 rounded ${active === 'enterprise' ? 'bg-white shadow' : 'text-slate-600'}`}>
            Empresarial
          </button>
        </div>
      </div>

      <div>
        {active === 'free' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold">Gratuito</h4>
              <p className="text-sm text-slate-600">Acceso básico a visualización de eventos y mapas.</p>
              <ul className="mt-3 text-sm space-y-1 text-slate-600">
                <li>• Visualización pública de eventos</li>
                <li>• Acceso al mapa global</li>
                <li>• Actualizaciones manuales</li>
              </ul>
            </div>
          </div>
        )}

        {active === 'premium' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold">Premium</h4>
              <p className="text-sm text-slate-600">Funciones avanzadas para usuarios registrados.</p>
              <ul className="mt-3 text-sm space-y-1 text-slate-600">
                <li>• Selección de zonas personalizadas</li>
                <li>• Auto-actualización más frecuente</li>
                <li>• Soporte prioritario</li>
              </ul>
              <div className="mt-4">
                <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Activar Premium</button>
              </div>
            </div>
          </div>
        )}

        {active === 'enterprise' && (
          <div className="p-4 border rounded-lg">
            <h4 className="font-semibold">Empresarial</h4>
            <p className="text-sm text-slate-600">Soluciones a medida para organizaciones.</p>
            <ul className="mt-3 text-sm space-y-1 text-slate-600">
              <li>• SLA y soporte dedicado</li>
              <li>• Integraciones y APIs</li>
              <li>• Despliegues privados y formación</li>
            </ul>
            <div className="mt-4">
              <a href="mailto:ventas@tuempresa.com?subject=Interés%20plan%20Empresarial" className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Contáctanos</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
