'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm fixed w-full z-50 top-0 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="shrink-0 flex items-center">
            <Link href="/" className="text-2xl font-bold text-indigo-600">
              Red ALTEA
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Inicio
            </Link>
            <Link href="/map" className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Mapa
            </Link>
            <Link href="/#nosotros" className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Sobre Nosotros
            </Link>
            <Link href="/login" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
              Acceso Admin
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button 
              className="text-slate-500 hover:text-slate-700 focus:outline-none transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 py-4">
            <div className="flex flex-col space-y-2">
              <Link href="/" className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                Inicio
              </Link>
              <Link href="/map" className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                Mapa
              </Link>
              <Link href="/#nosotros" className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                Sobre Nosotros
              </Link>
              <Link href="/login" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm text-center">
                Acceso Admin
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}