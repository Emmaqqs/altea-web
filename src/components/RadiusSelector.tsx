'use client';

import { useState } from 'react';

interface RadiusSelectorProps {
  currentRadius: number;
  onRadiusChange: (radius: number) => void;
  disabled?: boolean;
  className?: string;
}

const RADIUS_OPTIONS = [
  { value: 5, label: '5 km', description: 'Muy cerca' },
  { value: 10, label: '10 km', description: 'Radio estándar' },
  { value: 20, label: '20 km', description: 'Área amplia' },
  { value: 50, label: '50 km', description: 'Región extensa' }
];

export default function RadiusSelector({ 
  currentRadius, 
  onRadiusChange, 
  disabled = false,
  className = ''
}: RadiusSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentOption = RADIUS_OPTIONS.find(option => option.value === currentRadius) || RADIUS_OPTIONS[1];

  const handleRadiusSelect = (radius: number) => {
    onRadiusChange(radius);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="flex items-center justify-between w-full px-4 py-2 text-sm bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <div className="flex items-center">
          <svg className="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
          </svg>
          <span className="text-gray-700">{currentOption.label}</span>
        </div>
        <svg 
          className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          {/* Overlay para cerrar al hacer clic fuera */}
          <div 
            className="fixed inset-0"
            style={{ zIndex: 900 }}
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div
            className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg"
            style={{ zIndex: 950 }}
          >
            {RADIUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => handleRadiusSelect(option.value)}
                className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg ${
                  option.value === currentRadius 
                    ? 'bg-red-50 text-red-700 border-l-4 border-red-500' 
                    : 'text-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{option.label}</div>
                    <div className="text-xs text-gray-500">{option.description}</div>
                  </div>
                  {option.value === currentRadius && (
                    <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}