'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import SimpleAuthModal from '@/components/SimpleAuthModal';
import UserProfile from '@/components/UserProfile';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();

  // Cerrar menú cuando se hace clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleAuthClick = () => {
    if (!user) {
      setShowAuthModal(true);
    }
  };

  return (
    <>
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
              {user && (
                <Link href="/admin" className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  Dashboard
                </Link>
              )}
              
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-indigo-200"
                  >
                    <span className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                      {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                    </span>
                    <span>{user.firstName}</span>
                    <svg className={`w-4 h-4 transition-transform ${
                      showUserMenu ? 'rotate-180' : ''
                    }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Menú desplegable del usuario */}
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                      {/* Info del usuario */}
                      <div className="px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {user.phoneNumber}
                            </p>
                            {user.ineValidation?.isValidated && (
                              <div className="flex items-center mt-1">
                                <i className="ph ph-check-circle text-green-500 text-xs mr-1"></i>
                                <span className="text-xs text-green-600 font-medium">Verificado</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Opciones del menú */}
                      <div className="py-2">
                        <button
                          onClick={() => {
                            setShowUserProfile(true);
                            setShowUserMenu(false);
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <i className="ph ph-user mr-3 text-gray-400"></i>
                          Mi Perfil
                        </button>
                        <button
                          onClick={() => {
                            setShowUserProfile(true);
                            setShowUserMenu(false);
                            // Cambiar a la pestaña de zonas después de un delay
                            setTimeout(() => {
                              // Esta funcionalidad se puede agregar más tarde
                            }, 100);
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <i className="ph ph-map-pin mr-3 text-gray-400"></i>
                          Mis Zonas
                          <span className="ml-auto bg-blue-100 text-blue-800 text-xs font-medium px-2 py-0.5 rounded-full">
                            3
                          </span>
                        </button>
                        <div className="border-t border-gray-100 mt-2 pt-2">
                          <button
                            onClick={() => {
                              if (confirm('¿Deseas cerrar sesión?')) {
                                logout();
                                setShowUserMenu(false);
                              }
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <i className="ph ph-sign-out mr-3"></i>
                            Cerrar Sesión
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={handleAuthClick}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Iniciar Sesión
                </button>
              )}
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
                {user && (
                  <Link href="/admin" className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                    Dashboard
                  </Link>
                )}
                
                {user ? (
                  <div className="flex flex-col space-y-2 pt-2 border-t border-slate-200">
                    <div className="flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium text-slate-700">
                      <span className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white text-sm">
                        {user.firstName.charAt(0)}
                      </span>
                      <span>{user.profile?.fullName || `${user.firstName} ${user.lastName}`}</span>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm('¿Deseas cerrar sesión?')) {
                          logout();
                        }
                      }}
                      className="text-red-600 hover:text-red-700 px-3 py-2 rounded-md text-sm font-medium text-left"
                    >
                      Cerrar Sesión
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleAuthClick}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm text-center"
                  >
                    Iniciar Sesión
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Auth Modal */}
      <SimpleAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      {/* User Profile Modal */}
      {user && (
        <UserProfile
          isOpen={showUserProfile}
          onClose={() => setShowUserProfile(false)}
        />
      )}
    </>
  );
}