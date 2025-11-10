import { calculateDistance } from '@/services/api';

interface LocationInfoProps {
  className?: string;
}

export default function LocationInfo({ className = '' }: LocationInfoProps) {
  return (
    <div className={`bg-indigo-50 border border-indigo-200 rounded-xl p-6 ${className}`}>
      <div className="flex">
        <div className="flex-shrink-0">
          <svg className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <div className="ml-4">
          <h3 className="text-lg font-semibold text-indigo-900 mb-2">
            Eventos Relevantes para Ti
          </h3>
          <p className="text-indigo-700 text-sm mb-3">
            Al permitir el acceso a tu ubicación, Red ALTEA te mostrará únicamente eventos en un radio de 10 kilómetros, 
            manteniéndote informado solo de lo que realmente te afecta.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex items-start">
              <svg className="w-4 h-4 text-indigo-600 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-indigo-800">
                <strong>Privacidad protegida:</strong> Tu ubicación nunca se almacena ni comparte
              </span>
            </div>
            <div className="flex items-start">
              <svg className="w-4 h-4 text-indigo-600 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-indigo-800">
                <strong>Filtrado inteligente:</strong> Solo eventos que realmente te conciernen
              </span>
            </div>
            <div className="flex items-start">
              <svg className="w-4 h-4 text-indigo-600 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-indigo-800">
                <strong>Actualización automática:</strong> Cuando te mueves, tus eventos se actualizan
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}