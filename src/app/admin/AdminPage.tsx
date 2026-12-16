'use client';

import Script from 'next/script';
import { useAdminStats, usePendingReports, useReportValidation, useLoRaNodes, useLoRaNodeOperations } from '@/hooks/useData';
import { useCurrentLocation } from '@/hooks/useGeolocation';
import { useState, useEffect } from 'react';
import IneValidation from '@/components/IneValidation';
import LoRaNodeCard from '@/components/LoRaNodeCard';
import NodeConfigModal from '@/components/NodeConfigModal';
import NodeStatusChart from '@/components/NodeStatusChart';
import LoRaMapView from '@/components/LoRaMapView';
import LocationPermission from '@/components/LocationPermission';
import RadiusSelector from '@/components/RadiusSelector';
import { IneValidationResult, LoRaNode, LoRaNodeWithDistance } from '@/types';

export default function AdminPage() {
    const { data: adminStats, loading: statsLoading } = useAdminStats();
    const { reports: pendingReports, loading: reportsLoading, refetch: refetchReports } = usePendingReports();
    const { validateReport: apiValidateReport, loading: validationLoading } = useReportValidation();
    const [processingReports, setProcessingReports] = useState<Set<string>>(new Set());
    const [activeTab, setActiveTab] = useState<'validation' | 'ine' | 'map' | 'users' | 'lora'>('validation');

    // LoRa Nodes state
    const { nodes: loraNodes, loading: nodesLoading, refetch: refetchNodes, autoRefresh, toggleAutoRefresh } = useLoRaNodes();
    const { createNode, updateNode, deleteNode, loading: nodeOperationLoading } = useLoRaNodeOperations();
    const [showNodeModal, setShowNodeModal] = useState(false);
    const [editingNode, setEditingNode] = useState<LoRaNodeWithDistance | undefined>();
    const [selectedNode, setSelectedNode] = useState<LoRaNodeWithDistance | null>(null);

    // Location state for distance calculations
    const [userLocation, setUserLocation] = useState<{latitude: number, longitude: number, accuracy: number, timestamp: number} | null>(null);
    const [locationLoading, setLocationLoading] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [locationPermission, setLocationPermission] = useState<'prompt' | 'granted' | 'denied' | 'unavailable'>('prompt');
    const hasLocation = !!userLocation;
    const [manualLocation, setManualLocation] = useState<{lat: number, lng: number} | null>(null);
    const [useManualLocation, setUseManualLocation] = useState(false);
    const [showLocationSettings, setShowLocationSettings] = useState(false);
    const [coverageRadius, setCoverageRadius] = useState(10); // Radio en km
    const [showCoverageRadius, setShowCoverageRadius] = useState(false);

    // Debug: Logging ubicación
    useEffect(() => {
        // Activar radio automáticamente cuando se obtiene ubicación
        if (hasLocation && userLocation) {
            setShowCoverageRadius(true);
        } else if (!hasLocation) {
            // Resetear filtro cuando se pierde la ubicación
            setShowCoverageRadius(false);
        }
    }, [userLocation, hasLocation]);

    // Function to handle INE validation completion
    const handleIneValidationComplete = (result: IneValidationResult) => {
        console.log('INE validation completed:', result);
        // Here you can save the validation result to your backend
        // or perform any other actions with the validated INE data
    };
    
    // LoRa Node handlers
    const handleCreateNode = async (nodeData: Omit<LoRaNode, 'id'>) => {
        const newNode = await createNode(nodeData);
        if (newNode) {
            setShowNodeModal(false);
            refetchNodes();
        }
    };

    const handleUpdateNode = async (nodeData: Partial<LoRaNode>) => {
        if (!editingNode) return;
        
        const updatedNode = await updateNode(editingNode.id, nodeData);
        if (updatedNode) {
            setShowNodeModal(false);
            setEditingNode(undefined);
            refetchNodes();
        }
    };

    const handleDeleteNode = async (nodeId: string) => {
        if (confirm('¿Estás seguro de que quieres eliminar este nodo LoRa? Esta acción no se puede deshacer.')) {
            const success = await deleteNode(nodeId);
            if (success) {
                refetchNodes();
            }
        }
    };

    const handleEditNode = (node: LoRaNodeWithDistance) => {
        setEditingNode(node);
        setShowNodeModal(true);
    };

    const handleViewNodeDetails = (node: LoRaNodeWithDistance) => {
        setSelectedNode(node);
    };

    const handleSaveNode = async (nodeData: Omit<LoRaNode, 'id'> | Partial<LoRaNode>) => {
        if (editingNode) {
            // Es una actualización
            await handleUpdateNode(nodeData as Partial<LoRaNode>);
        } else {
            // Es una creación
            await handleCreateNode(nodeData as Omit<LoRaNode, 'id'>);
        }
    };

    const handleCloseNodeModal = () => {
        setShowNodeModal(false);
        setEditingNode(undefined);
    };

    // Location and distance functions
    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
        const R = 6371; // Earth's radius in kilometers
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    };

    const getCurrentLocation = () => {
        const result = useManualLocation && manualLocation ? manualLocation : userLocation ? { lat: userLocation.latitude, lng: userLocation.longitude } : null;
        return result;
    };

    const getNodesWithDistances = (): LoRaNodeWithDistance[] => {
        const currentLoc = getCurrentLocation();
        if (!currentLoc || !loraNodes) return loraNodes || [];

        return loraNodes.map(node => ({
            ...node,
            distance: calculateDistance(currentLoc.lat, currentLoc.lng, node.position[0], node.position[1])
        })).sort((a, b) => (a.distance || 0) - (b.distance || 0));
    };

    const getNodesInRadius = (): LoRaNodeWithDistance[] => {
        const nodesWithDistances = getNodesWithDistances();
        const currentLoc = getCurrentLocation();

        if (!currentLoc || !showCoverageRadius) return nodesWithDistances;

        return nodesWithDistances.filter(node => 
            node.distance !== undefined && node.distance <= coverageRadius
        );
    };

    const handleManualLocationChange = (lat: number, lng: number) => {
        setManualLocation({ lat, lng });
        setUseManualLocation(true);
    };

    const handleUseCurrentLocation = () => {
        setUseManualLocation(false);
        setManualLocation(null);
    };

    const handleRequestLocation = () => {
        // El hook useCurrentLocation maneja automáticamente la solicitud de ubicación
        // cuando se monta el componente LocationPermission
        console.log('Solicitando ubicación...');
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
                                <div className="space-y-6">
                                    {/* Header con controles */}
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-800">Nodos LoRa</h2>
                                            <p className="text-slate-600">Monitoreo y gestión de la red de sensores LoRa</p>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <button
                                                onClick={toggleAutoRefresh}
                                                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                                    autoRefresh
                                                        ? 'bg-green-100 text-green-700 border border-green-200'
                                                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                                                }`}
                                            >
                                                <i className={`ph ph-refresh mr-2 ${autoRefresh ? 'animate-spin' : ''}`}></i>
                                                {autoRefresh ? 'Auto-refresco ON' : 'Auto-refresco OFF'}
                                            </button>
                                            <button
                                                onClick={() => setShowNodeModal(true)}
                                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                            >
                                                <i className="ph ph-plus mr-2"></i>
                                                Agregar Nodo
                                            </button>
                                        </div>
                                    </div>

                                    {/* Estadísticas */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div className="bg-white p-4 rounded-xl border border-slate-200">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm text-slate-600">Total Nodos</p>
                                                    <p className="text-2xl font-bold text-slate-800">
                                                        {nodesLoading ? '...' : loraNodes?.length || 0}
                                                    </p>
                                                </div>
                                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                    <i className="ph ph-broadcast text-blue-600"></i>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white p-4 rounded-xl border border-slate-200">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm text-slate-600">En Línea</p>
                                                    <p className="text-2xl font-bold text-green-600">
                                                        {nodesLoading ? '...' : loraNodes?.filter(n => n.status === 'online').length || 0}
                                                    </p>
                                                </div>
                                                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                    <i className="ph ph-wifi-high text-green-600"></i>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white p-4 rounded-xl border border-slate-200">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm text-slate-600">Fuera de Línea</p>
                                                    <p className="text-2xl font-bold text-red-600">
                                                        {nodesLoading ? '...' : loraNodes?.filter(n => n.status === 'offline').length || 0}
                                                    </p>
                                                </div>
                                                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                                    <i className="ph ph-wifi-slash text-red-600"></i>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white p-4 rounded-xl border border-slate-200">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm text-slate-600">Batería Promedio</p>
                                                    <p className="text-2xl font-bold text-slate-800">
                                                        {nodesLoading ? '...' : loraNodes?.length ?
                                                            Math.round(loraNodes.reduce((sum, n) => sum + n.batteryLevel, 0) / loraNodes.length) : 0}%
                                                    </p>
                                                </div>
                                                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                                                    <i className="ph ph-battery-high text-yellow-600"></i>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                  

                                    {/* Lista de Nodos */}
                                    <div className="bg-white rounded-xl border border-slate-200 p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-slate-800">
                                                Lista de Nodos ({getNodesInRadius().length}{showCoverageRadius ? ` de ${loraNodes?.length || 0}` : ''})
                                            </h3>
                                            <div className="flex items-center space-x-2 text-sm text-slate-600">
                                                {showCoverageRadius && (
                                                    <div className="flex items-center space-x-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-200">
                                                        <i className="ph ph-circle"></i>
                                                        <span>Radio {coverageRadius}km activo</span>
                                                        <button
                                                            onClick={() => setShowCoverageRadius(false)}
                                                            className="ml-1 hover:bg-blue-100 rounded-full p-0.5"
                                                            title="Desactivar filtro por radio"
                                                        >
                                                            <i className="ph ph-x text-xs"></i>
                                                        </button>
                                                    </div>
                                                )}
                                                <i className="ph ph-info text-indigo-500"></i>
                                                <span>Haz clic en un nodo para ver detalles</span>
                                            </div>
                                        </div>

                                        {nodesLoading ? (
                                            <div className="space-y-4">
                                                {[...Array(3)].map((_, i) => (
                                                    <div key={i} className="animate-pulse">
                                                        <div className="h-32 bg-slate-200 rounded-lg"></div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : loraNodes?.length ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                        {getNodesInRadius().map(node => (
                                                    <LoRaNodeCard
                                                        key={node.id}
                                                        node={node}
                                                        onEdit={handleEditNode}
                                                        onDelete={handleDeleteNode}
                                                        onViewDetails={handleViewNodeDetails}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-12">
                                                <i className="ph ph-broadcast text-4xl text-slate-400 mb-4"></i>
                                                <h4 className="text-lg font-medium text-slate-600 mb-2">No hay nodos LoRa</h4>
                                                <p className="text-slate-500 mb-4">Comienza agregando tu primer nodo a la red</p>
                                                <button
                                                    onClick={() => setShowNodeModal(true)}
                                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                                >
                                                    <i className="ph ph-plus mr-2"></i>
                                                    Agregar Primer Nodo
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                          {/* Configuración de Ubicación y Radio */}
                                    <div className="bg-white rounded-xl border border-slate-200 p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-slate-800">Configuración de Ubicación</h3>
                                            {hasLocation && (
                                                <button
                                                    onClick={() => setShowCoverageRadius(!showCoverageRadius)}
                                                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                                                        showCoverageRadius
                                                            ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                    }`}
                                                    title={showCoverageRadius ? 'Ocultar radio en el mapa' : 'Mostrar radio en el mapa'}
                                                >
                                                    <i className={`ph ph-circle mr-1 ${showCoverageRadius ? 'text-blue-600' : 'text-slate-400'}`}></i>
                                                    {showCoverageRadius ? 'Radio Visible' : 'Radio Oculto'}
                                                </button>
                                            )}
                                        </div>
                                        <div className="space-y-4">
                                            <LocationPermission
                                                onLocationGranted={(location) => {
                                                    console.log('✅ Ubicación concedida por GPS:', location);
                                                    setUserLocation({
                                                        latitude: location.latitude,
                                                        longitude: location.longitude,
                                                        accuracy: 10, // Valor por defecto
                                                        timestamp: Date.now()
                                                    });
                                                    setLocationPermission('granted');
                                                    setLocationLoading(false);
                                                    setLocationError(null);
                                                }}
                                                onLocationDenied={() => {
                                                    console.log('❌ Ubicación denegada');
                                                    setLocationPermission('denied');
                                                    setLocationLoading(false);
                                                    setUserLocation(null);
                                                    setShowCoverageRadius(false);
                                                }}
                                                contextTitle="Ubicación de Nodos LoRa activada"
                                                contextMessage={`Mostrando nodos LoRa en un radio de ${coverageRadius} km de tu ubicación`}
                                                showRadiusInfo={true}
                                            />
                                            <RadiusSelector
                                                currentRadius={coverageRadius}
                                                onRadiusChange={(radius) => {
                                                    setCoverageRadius(radius);
                                                    console.log('Radio cambiado a:', radius);
                                                }}
                                            />
                                        </div>
                                    </div>
                                    {/* Mapa de Nodos LoRa */}
                                    {loraNodes && loraNodes.length > 0 && (
                                        <LoRaMapView
                                            nodes={getNodesInRadius()}
                                            height="500px"
                                            onNodeSelect={setSelectedNode}
                                            selectedNodeId={selectedNode?.id}
                                            userLocation={getCurrentLocation()}
                                            radius={coverageRadius}
                                            showRadius={showCoverageRadius}
                                            onToggleRadius={() => setShowCoverageRadius(!showCoverageRadius)}
                                        />
                                    )}

                                    {/* Detalles del Nodo Seleccionado */}
                                    {selectedNode && (
                                        <div className="bg-white rounded-xl border border-slate-200 p-6">
                                            <div className="flex items-center justify-between mb-6">
                                                <div>
                                                    <h3 className="text-xl font-semibold text-slate-800">
                                                        Detalles del Nodo: {selectedNode.id}
                                                    </h3>
                                                    <p className="text-sm text-slate-600 mt-1">
                                                        Información completa y métricas del sensor LoRa
                                                    </p>
                                                </div>
                                                <div className="flex items-center space-x-3">
                                                    <button
                                                        onClick={() => handleEditNode(selectedNode)}
                                                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
                                                    >
                                                        <i className="ph ph-pencil mr-2"></i>
                                                        Editar Nodo
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteNode(selectedNode.id)}
                                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                                                    >
                                                        <i className="ph ph-trash mr-2"></i>
                                                        Eliminar
                                                    </button>
                                                    <button
                                                        onClick={() => setSelectedNode(null)}
                                                        className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                                                        title="Cerrar detalles"
                                                    >
                                                        <i className="ph ph-x"></i>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                                {/* Información Principal */}
                                                <div className="lg:col-span-2 space-y-6">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div className="bg-slate-50 p-4 rounded-lg">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <span className="text-sm font-medium text-slate-600">Estado</span>
                                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                                    selectedNode.status === 'online' ? 'bg-green-100 text-green-700' :
                                                                    selectedNode.status === 'offline' ? 'bg-red-100 text-red-700' :
                                                                    'bg-yellow-100 text-yellow-700'
                                                                }`}>
                                                                    {selectedNode.status === 'online' ? 'En línea' :
                                                                     selectedNode.status === 'offline' ? 'Fuera de línea' : 'Mantenimiento'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center">
                                                                <i className={`ph ph-wifi-high text-lg mr-2 ${
                                                                    selectedNode.status === 'online' ? 'text-green-500' :
                                                                    selectedNode.status === 'offline' ? 'text-red-500' : 'text-yellow-500'
                                                                }`}></i>
                                                                <span className="text-sm text-slate-700">
                                                                    Última conexión: {new Date(selectedNode.lastSeen).toLocaleString('es-MX')}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="bg-slate-50 p-4 rounded-lg">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <span className="text-sm font-medium text-slate-600">Batería</span>
                                                                <span className="text-sm font-bold text-slate-800">{selectedNode.batteryLevel}%</span>
                                                            </div>
                                                            <div className="w-full bg-slate-200 rounded-full h-2">
                                                                <div
                                                                    className={`h-2 rounded-full transition-all duration-300 ${
                                                                        selectedNode.batteryLevel > 50 ? 'bg-green-500' :
                                                                        selectedNode.batteryLevel > 20 ? 'bg-yellow-500' : 'bg-red-500'
                                                                    }`}
                                                                    style={{ width: `${selectedNode.batteryLevel}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>

                                                        <div className="bg-slate-50 p-4 rounded-lg">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <span className="text-sm font-medium text-slate-600">Sensores</span>
                                                                <span className="text-sm font-bold text-slate-800">{selectedNode.sensors.length}</span>
                                                            </div>
                                                            <div className="flex flex-wrap gap-1">
                                                                {selectedNode.sensors.slice(0, 3).map(sensor => (
                                                                    <span
                                                                        key={sensor.id}
                                                                        className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs"
                                                                    >
                                                                        {sensor.type === 'flood' ? '🌊 Inundación' :
                                                                         sensor.type === 'air_quality' ? '💨 Calidad Aire' :
                                                                         sensor.type === 'earthquake' ? '🌋 Sismo' :
                                                                         sensor.type === 'fire' ? '🔥 Incendio' : sensor.type}
                                                                    </span>
                                                                ))}
                                                                {selectedNode.sensors.length > 3 && (
                                                                    <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs">
                                                                        +{selectedNode.sensors.length - 3} más
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="bg-slate-50 p-4 rounded-lg">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <span className="text-sm font-medium text-slate-600">Ubicación</span>
                                                            </div>
                                                            <div className="text-sm text-slate-700">
                                                                <div>Lat: {selectedNode.position[0].toFixed(6)}</div>
                                                                <div>Lng: {selectedNode.position[1].toFixed(6)}</div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Configuración */}
                                                    <div className="bg-slate-50 p-4 rounded-lg">
                                                        <h4 className="text-sm font-medium text-slate-600 mb-3">Configuración del Nodo</h4>
                                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                                            <div>
                                                                <span className="text-slate-500">Umbral de alerta:</span>
                                                                <div className="font-medium text-slate-800">{selectedNode.config.threshold}</div>
                                                            </div>
                                                            <div>
                                                                <span className="text-slate-500">Intervalo transmisión:</span>
                                                                <div className="font-medium text-slate-800">{selectedNode.config.interval} min</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Gráfico de Estado */}
                                                <div className="lg:col-span-1">
                                                    <NodeStatusChart
                                                        nodeId={selectedNode.id}
                                                        sensorId={selectedNode.sensors[0]?.id}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </main>
                </div>

                {/* Modal para configuración de nodos LoRa */}
                <NodeConfigModal
                    isOpen={showNodeModal}
                    onClose={handleCloseNodeModal}
                    onSave={handleSaveNode}
                    node={editingNode}
                    loading={nodeOperationLoading}
                />
            </div>
        </>
    );
}
