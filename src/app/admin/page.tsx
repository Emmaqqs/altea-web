'use client';

import Script from 'next/script';

export default function AdminPage() {
    
    const validateReport = (id: string, isValid: boolean) => {
        const report = document.getElementById(id);
        if (!report) return;

        const badge = report.querySelector('.status-badge');
        const actions = report.querySelector('.action-buttons');

        if (isValid) {
            report.classList.remove('bg-white');
            report.classList.add('bg-green-50', 'border-l-4', 'border-green-500');
            
            if (badge) {
                badge.className = 'px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200 flex items-center w-fit';
                badge.innerHTML = '<i class="ph ph-check-circle mr-1 text-lg"></i> VALIDADO';
            }
            
            if (actions) {
                actions.innerHTML = '<span class="text-green-700 text-sm font-medium flex items-center animate-bounce"><i class="ph ph-paper-plane-right mr-2"></i> Publicado en mapa</span>';
            }
        } else {
            report.classList.add('opacity-50', 'bg-red-50');
            
            if (badge) {
                badge.className = 'px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200 w-fit';
                badge.textContent = 'DESCARTADO';
            }
            
            if (actions) {
                actions.innerHTML = '<span class="text-red-700 text-sm font-medium">Reporte archivado como falso</span>';
            }
        }
    };

    return (
        <>
            <Script src="https://unpkg.com/@phosphor-icons/web" strategy="beforeInteractive" />
            <div className="bg-slate-50 text-slate-900">
                <div className="min-h-screen flex">
                    {/* Sidebar (Navegación Lateral) */}
                    <aside className="w-64 bg-slate-900 text-white hidden md:flex flex-col">
                        <div className="h-16 flex items-center px-6 border-b border-slate-800">
                            <span className="text-xl font-bold text-indigo-400">Red ALTEA <span className="text-xs text-slate-400 font-normal">Admin</span></span>
                        </div>
                        <nav className="flex-1 px-4 py-6 space-y-2">
                            <a href="#" className="flex items-center px-4 py-3 bg-indigo-600 rounded-lg text-white shadow-lg shadow-indigo-500/20">
                                <i className="ph ph-check-circle text-xl mr-3"></i>
                                <span className="font-medium">Validación</span>
                                <span className="ml-auto bg-white text-indigo-600 py-0.5 px-2 rounded-full text-xs font-bold">3</span>
                            </a>
                            <a href="#" className="flex items-center px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                                <i className="ph ph-map-trifold text-xl mr-3"></i>
                                <span className="font-medium">Mapa General</span>
                            </a>
                            <a href="#" className="flex items-center px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                                <i className="ph ph-users text-xl mr-3"></i>
                                <span className="font-medium">Usuarios</span>
                            </a>
                            <a href="#" className="flex items-center px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                                <i className="ph ph-broadcast text-xl mr-3"></i>
                                <span className="font-medium">Nodos LoRa</span>
                            </a>
                        </nav>
                        <div className="p-4 border-t border-slate-800">
                            <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold">A</div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium">Admin</p>
                                    <p className="text-xs text-slate-400">Moderador</p>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1 flex flex-col">
                        {/* Topbar móvil */}
                        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-8">
                            <h1 className="text-xl font-bold text-slate-800">Cola de Validación de Reportes</h1>
                            <div className="flex items-center space-x-4">
                                <button className="p-2 text-slate-400 hover:text-indigo-600 relative">
                                    <i className="ph ph-bell text-xl"></i>
                                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                                </button>
                                <a href="index.html" className="text-sm text-indigo-600 hover:underline">Ir al Inicio</a>
                            </div>
                        </header>

                        {/* Dashboard Content */}
                        <div className="p-6 md:p-8 overflow-y-auto">
                            
                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                                    <div className="p-3 rounded-lg bg-indigo-50 text-indigo-600 mr-4">
                                        <i className="ph ph-clock text-2xl"></i>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-500 font-medium">Pendientes</p>
                                        <p className="text-2xl font-bold text-slate-800">12</p>
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                                    <div className="p-3 rounded-lg bg-green-50 text-green-600 mr-4">
                                        <i className="ph ph-check-fat text-2xl"></i>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-500 font-medium">Validados Hoy</p>
                                        <p className="text-2xl font-bold text-slate-800">45</p>
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                                    <div className="p-3 rounded-lg bg-red-50 text-red-600 mr-4">
                                        <i className="ph ph-warning-circle text-2xl"></i>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-500 font-medium">Falsos/Spam</p>
                                        <p className="text-2xl font-bold text-slate-800">3</p>
                                    </div>
                                </div>
                            </div>

                            {/* Lista de Reportes */}
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                                    <h3 className="font-semibold text-slate-800">Entrantes Recientes (WhatsApp Bot)</h3>
                                    <span className="text-xs font-medium bg-green-100 text-green-700 px-2 py-1 rounded-full flex items-center">
                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span> En vivo
                                    </span>
                                </div>

                                <div className="divide-y divide-slate-100" id="report-list">
                                    
                                    {/* Item 1: Inundación (Pendiente) */}
                                    <div className="p-6 hover:bg-slate-50 transition-colors group" id="report-1">
                                        <div className="flex flex-col md:flex-row gap-6">
                                            {/* Icono/Tipo */}
                                            <div className="shrink-0">
                                                <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                                                    <i className="ph ph-waves text-2xl"></i>
                                                </div>
                                            </div>
                                            {/* Contenido */}
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <h4 className="text-lg font-bold text-slate-900">Reporte de Inundación</h4>
                                                        <p className="text-sm text-slate-500 flex items-center mt-1">
                                                            <i className="ph ph-whatsapp-logo text-green-500 mr-1"></i>
                                                            +52 55 **** 1234 • Hace 2 minutos
                                                        </p>
                                                    </div>
                                                    <span className="status-badge px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 border border-yellow-200">
                                                        Pendiente Revisión
                                                    </span>
                                                </div>
                                                <p className="text-slate-700 mb-4 bg-slate-100 p-3 rounded-lg italic border-l-4 border-indigo-400">
                                                    "El agua ya subió a la banqueta en la esquina de Juárez e Hidalgo. No pasan autos."
                                                </p>
                                                
                                                {/* Meta Info Grid */}
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                                    <div className="text-sm">
                                                        <span className="block text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Ubicación</span>
                                                        <div className="flex items-center text-slate-700">
                                                            <i className="ph ph-map-pin text-indigo-500 mr-2"></i>
                                                            Av. Juárez 45, Centro
                                                        </div>
                                                    </div>
                                                    <div className="text-sm">
                                                        <span className="block text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Evidencia</span>
                                                        <div className="flex items-center text-indigo-600 cursor-pointer hover:underline">
                                                            <i className="ph ph-image mr-2"></i>
                                                            Ver foto adjunta (IMG_2025.jpg)
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex gap-3 mt-2 action-buttons">
                                                    <button onClick={() => validateReport('report-1', true)} className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-sm shadow-indigo-200">
                                                        <i className="ph ph-check-bold mr-2"></i> Validar y Publicar
                                                    </button>
                                                    <button onClick={() => validateReport('report-1', false)} className="flex-1 sm:flex-none bg-white border border-slate-300 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center">
                                                        <i className="ph ph-x-bold mr-2"></i> Descartar
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Item 2: Árbol Caído (Pendiente) */}
                                    <div className="p-6 hover:bg-slate-50 transition-colors group" id="report-2">
                                        <div className="flex flex-col md:flex-row gap-6">
                                            <div className="shrink-0">
                                                <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                                                    <i className="ph ph-tree text-2xl"></i>
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <h4 className="text-lg font-bold text-slate-900">Obstrucción Vial (Árbol)</h4>
                                                        <p className="text-sm text-slate-500 flex items-center mt-1">
                                                            <i className="ph ph-whatsapp-logo text-green-500 mr-1"></i>
                                                            +52 55 **** 9876 • Hace 15 minutos
                                                        </p>
                                                    </div>
                                                    <span className="status-badge px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 border border-yellow-200">
                                                        Pendiente Revisión
                                                    </span>
                                                </div>
                                                <p className="text-slate-700 mb-4 bg-slate-100 p-3 rounded-lg italic border-l-4 border-indigo-400">
                                                    "Se cayó una rama grande sobre los cables de luz."
                                                </p>
                                                <div className="flex gap-3 mt-2 action-buttons">
                                                    <button onClick={() => validateReport('report-2', true)} className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-sm shadow-indigo-200">
                                                        <i className="ph ph-check-bold mr-2"></i> Validar y Publicar
                                                    </button>
                                                    <button onClick={() => validateReport('report-2', false)} className="flex-1 sm:flex-none bg-white border border-slate-300 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center">
                                                        <i className="ph ph-x-bold mr-2"></i> Descartar
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Item 3: Ayuda Vecinal (Ya validado ejemplo) */}
                                    <div className="p-6 bg-slate-50/50 opacity-75" id="report-3">
                                        <div className="flex flex-col md:flex-row gap-6">
                                            <div className="shrink-0">
                                                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                                                    <i className="ph ph-hand-heart text-2xl"></i>
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <h4 className="text-lg font-bold text-slate-900">Ofrecimiento de Ayuda</h4>
                                                        <p className="text-sm text-slate-500 flex items-center mt-1">
                                                            <i className="ph ph-whatsapp-logo text-green-500 mr-1"></i>
                                                            +52 55 **** 5555 • Hace 1 hora
                                                        </p>
                                                    </div>
                                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200 flex items-center">
                                                        <i className="ph ph-check mr-1"></i> Publicado
                                                    </span>
                                                </div>
                                                <p className="text-slate-700 mb-2">
                                                    "Tengo 10 costales de arena disponibles si alguien necesita."
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
