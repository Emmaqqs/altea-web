'use client';

import Script from 'next/script';
import { useAdminStats, usePendingReports, useReportValidation } from '@/hooks/useData';
import { useState, useEffect } from 'react';
import IneValidation from '@/components/IneValidation';
import { IneValidationResult } from '@/types';

export default function AdminPage() {
    const { data: adminStats, loading: statsLoading } = useAdminStats();
    const { reports: pendingReports, loading: reportsLoading, refetch: refetchReports } = usePendingReports();
    const { validateReport: apiValidateReport, loading: validationLoading } = useReportValidation();
    const [processingReports, setProcessingReports] = useState<Set<string>>(new Set());
    const [activeTab, setActiveTab] = useState<'validation' | 'ine' | 'map' | 'users' | 'lora'>('validation');

    // Function to handle INE validation completion
    const handleIneValidationComplete = (result: IneValidationResult) => {
        console.log('INE validation completed:', result);
        // Here you can save the validation result to your backend
        // or perform any other actions with the validated INE data
    };
    
    const handleValidateReport = async (reportId: string, isValid: boolean) => {
        setProcessingReports(prev => new Set([...prev, reportId]));
        
        try {
            await apiValidateReport(reportId, isValid);
            
            // Actualizar UI inmediatamente
            const report = document.getElementById(reportId);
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
            
            // Refrescar datos después de 2 segundos
            setTimeout(() => {
                refetchReports();
            }, 2000);
            
        } catch (error) {
            console.error('Error al validar reporte:', error);
        } finally {
            setProcessingReports(prev => {
                const newSet = new Set(prev);
                newSet.delete(reportId);
                return newSet;
            });
        }
    };
    
    // Función de compatibilidad para el HTML existente
    const validateReport = (id: string, isValid: boolean) => {
        handleValidateReport(id, isValid);
    };

    // Asegurarse de que la función esté disponible globalmente para los botones HTML
    useEffect(() => {
        (window as any).validateReport = validateReport;
    }, []);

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
                            <button
                                onClick={() => setActiveTab('validation')}
                                className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors ${
                                    activeTab === 'validation'
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                            >
                                <i className="ph ph-check-circle text-xl mr-3"></i>
                                <span className="font-medium">Validación</span>
                                <span className="ml-auto bg-white text-indigo-600 py-0.5 px-2 rounded-full text-xs font-bold">
                                    {statsLoading ? '...' : adminStats?.pendingReports || 0}
                                </span>
                            </button>
                            <button
                                onClick={() => setActiveTab('ine')}
                                className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors ${
                                    activeTab === 'ine'
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                            >
                                <i className="ph ph-identification-card text-xl mr-3"></i>
                                <span className="font-medium">Validación INE</span>
                                <span className="ml-auto bg-blue-100 text-blue-600 py-0.5 px-2 rounded-full text-xs font-bold">
                                    NUEVO
                                </span>
                            </button>
                            <button
                                onClick={() => setActiveTab('map')}
                                className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors ${
                                    activeTab === 'map'
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                            >
                                <i className="ph ph-map-trifold text-xl mr-3"></i>
                                <span className="font-medium">Mapa General</span>
                            </button>
                            <button
                                onClick={() => setActiveTab('users')}
                                className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors ${
                                    activeTab === 'users'
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                            >
                                <i className="ph ph-users text-xl mr-3"></i>
                                <span className="font-medium">Usuarios</span>
                            </button>
                            <button
                                onClick={() => setActiveTab('lora')}
                                className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors ${
                                    activeTab === 'lora'
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                            >
                                <i className="ph ph-broadcast text-xl mr-3"></i>
                                <span className="font-medium">Nodos LoRa</span>
                            </button>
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
                            <h1 className="text-xl font-bold text-slate-800">
                                {activeTab === 'validation' && 'Cola de Validación de Reportes'}
                                {activeTab === 'ine' && 'Validación de INE'}
                                {activeTab === 'map' && 'Mapa General'}
                                {activeTab === 'users' && 'Gestión de Usuarios'}
                                {activeTab === 'lora' && 'Nodos LoRa'}
                            </h1>
                            <div className="flex items-center space-x-4">
                                <button className="p-2 text-slate-400 hover:text-indigo-600 relative">
                                    <i className="ph ph-bell text-xl"></i>
                                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                                </button>
                                <a href="/" className="text-sm text-indigo-600 hover:underline">Ir al Inicio</a>
                            </div>
                        </header>

                        {/* Dashboard Content */}
                        <div className="p-6 md:p-8 overflow-y-auto">
                            
                            {/* Render content based on active tab */}
                            {activeTab === 'validation' && (
                                <>
                                    {/* Stats Cards */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                                            <div className="p-3 rounded-lg bg-indigo-50 text-indigo-600 mr-4">
                                                <i className="ph ph-clock text-2xl"></i>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-500 font-medium">Pendientes</p>
                                                <p className="text-2xl font-bold text-slate-800">
                                                    {statsLoading ? '...' : adminStats?.pendingReports || 0}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                                            <div className="p-3 rounded-lg bg-green-50 text-green-600 mr-4">
                                                <i className="ph ph-check-fat text-2xl"></i>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-500 font-medium">Validados Hoy</p>
                                                <p className="text-2xl font-bold text-slate-800">
                                                    {statsLoading ? '...' : adminStats?.validatedToday || 0}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
                                            <div className="p-3 rounded-lg bg-red-50 text-red-600 mr-4">
                                                <i className="ph ph-warning-circle text-2xl"></i>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-500 font-medium">Falsos/Spam</p>
                                                <p className="text-2xl font-bold text-slate-800">
                                                    {statsLoading ? '...' : adminStats?.falseReports || 0}
                                                </p>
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
                                    
                                    {/* Loading state */}
                                    {reportsLoading && (
                                        <div className="p-6 text-center">
                                            <div className="animate-spin inline-block w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
                                            <p className="text-slate-600 mt-2">Cargando reportes...</p>
                                        </div>
                                    )}
                                    
                                    {/* No reports state */}
                                    {!reportsLoading && (!pendingReports || pendingReports.length === 0) && (
                                        <div className="p-6 text-center">
                                            <div className="text-slate-400 mb-2">
                                                <i className="ph ph-check-circle text-4xl"></i>
                                            </div>
                                            <p className="text-slate-600">No hay reportes pendientes</p>
                                            <p className="text-sm text-slate-400">Todos los reportes han sido procesados</p>
                                        </div>
                                    )}
                                    
                                    {/* Dynamic reports from API */}
                                    {pendingReports?.map((report, index) => {
                                        const isProcessing = processingReports.has(report.id);
                                        const getIcon = () => {
                                            switch (report.subcategory) {
                                                case 'flood': return 'ph-waves';
                                                case 'fallen_tree': return 'ph-tree';
                                                case 'water_leak': return 'ph-drop';
                                                case 'gas_leak': return 'ph-flame';
                                                case 'pothole': return 'ph-warning-circle';
                                                case 'community_help': return 'ph-hand-heart';
                                                default: return 'ph-warning-triangle';
                                            }
                                        };
                                        
                                        const getIconColor = () => {
                                            switch (report.subcategory) {
                                                case 'flood': return 'bg-red-100 text-red-600';
                                                case 'fallen_tree': return 'bg-orange-100 text-orange-600';
                                                case 'water_leak': return 'bg-blue-100 text-blue-600';
                                                case 'gas_leak': return 'bg-red-100 text-red-600';
                                                case 'pothole': return 'bg-yellow-100 text-yellow-600';
                                                case 'community_help': return 'bg-blue-100 text-blue-600';
                                                default: return 'bg-gray-100 text-gray-600';
                                            }
                                        };
                                        
                                        const timeAgo = () => {
                                            const diff = Date.now() - new Date(report.timestamp).getTime();
                                            const minutes = Math.floor(diff / 60000);
                                            const hours = Math.floor(minutes / 60);
                                            const days = Math.floor(hours / 24);
                                            
                                            if (days > 0) return `Hace ${days} día${days > 1 ? 's' : ''}`;
                                            if (hours > 0) return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
                                            return `Hace ${Math.max(1, minutes)} minuto${minutes !== 1 ? 's' : ''}`;
                                        };
                                        
                                        return (
                                            <div key={report.id} className="p-6 hover:bg-slate-50 transition-colors group" id={report.id}>
                                                <div className="flex flex-col md:flex-row gap-6">
                                                    {/* Icono/Tipo */}
                                                    <div className="shrink-0">
                                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getIconColor()}`}>
                                                            <i className={`${getIcon()} text-2xl`}></i>
                                                        </div>
                                                    </div>
                                                    {/* Contenido */}
                                                    <div className="flex-1">
                                                        <div className="flex justify-between items-start mb-2">
                                                            <div>
                                                                <h4 className="text-lg font-bold text-slate-900">{report.title}</h4>
                                                                <p className="text-sm text-slate-500 flex items-center mt-1">
                                                                    <i className="ph ph-whatsapp-logo text-green-500 mr-1"></i>
                                                                    {report.reportedBy} • {timeAgo()}
                                                                </p>
                                                            </div>
                                                            <span className="status-badge px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 border border-yellow-200">
                                                                Pendiente Revisión
                                                            </span>
                                                        </div>
                                                        <p className="text-slate-700 mb-4 bg-slate-100 p-3 rounded-lg italic border-l-4 border-indigo-400">
                                                            "{report.description}"
                                                        </p>
                                                        
                                                        {/* Meta Info Grid */}
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                                            <div className="text-sm">
                                                                <span className="block text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Ubicación</span>
                                                                <div className="flex items-center text-slate-700">
                                                                    <i className="ph ph-map-pin text-indigo-500 mr-2"></i>
                                                                    Lat: {report.position[0].toFixed(4)}, Lng: {report.position[1].toFixed(4)}
                                                                </div>
                                                            </div>
                                                            {report.images && report.images.length > 0 && (
                                                                <div className="text-sm">
                                                                    <span className="block text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Evidencia</span>
                                                                    <div className="flex items-center text-indigo-600 cursor-pointer hover:underline">
                                                                        <i className="ph ph-image mr-2"></i>
                                                                        Ver foto adjunta ({report.images[0]})
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Actions */}
                                                        <div className="flex gap-3 mt-2 action-buttons">
                                                            <button 
                                                                onClick={() => handleValidateReport(report.id, true)} 
                                                                disabled={isProcessing}
                                                                className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-sm shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                {isProcessing ? (
                                                                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                                                                ) : (
                                                                    <>
                                                                        <i className="ph ph-check-bold mr-2"></i> Validar y Publicar
                                                                    </>
                                                                )}
                                                            </button>
                                                            <button 
                                                                onClick={() => handleValidateReport(report.id, false)} 
                                                                disabled={isProcessing}
                                                                className="flex-1 sm:flex-none bg-white border border-slate-300 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                {isProcessing ? (
                                                                    <div className="animate-spin w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full"></div>
                                                                ) : (
                                                                    <>
                                                                        <i className="ph ph-x-bold mr-2"></i> Descartar
                                                                    </>
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}

                                </div>
                            </div>
                                </>
                            )}

                            {activeTab === 'ine' && (
                                <IneValidation onValidationComplete={handleIneValidationComplete} />
                            )}

                            {activeTab === 'map' && (
                                <div className="text-center py-12">
                                    <i className="ph ph-map-trifold text-6xl text-gray-400 mb-4"></i>
                                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Mapa General</h3>
                                    <p className="text-gray-500">Esta funcionalidad estará disponible próximamente</p>
                                </div>
                            )}

                            {activeTab === 'users' && (
                                <div className="text-center py-12">
                                    <i className="ph ph-users text-6xl text-gray-400 mb-4"></i>
                                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Gestión de Usuarios</h3>
                                    <p className="text-gray-500">Esta funcionalidad estará disponible próximamente</p>
                                </div>
                            )}

                            {activeTab === 'lora' && (
                                <div className="text-center py-12">
                                    <i className="ph ph-broadcast text-6xl text-gray-400 mb-4"></i>
                                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Nodos LoRa</h3>
                                    <p className="text-gray-500">Esta funcionalidad estará disponible próximamente</p>
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
