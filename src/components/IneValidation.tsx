"use client";

import { useState, useCallback, useRef } from 'react';
import { IneValidationRequest, IneValidationResult, IneValidationResponse } from '@/types';
import CameraModal from './CameraModal';

interface IneValidationProps {
  onValidationComplete?: (result: IneValidationResult) => void;
  onClose?: () => void;
}

export default function IneValidation({ onValidationComplete, onClose }: IneValidationProps) {
  const [step, setStep] = useState<'upload' | 'processing' | 'results'>('upload');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<IneValidationResult | null>(null);
  
  // File inputs
  const [ineFront, setIneFront] = useState<string | null>(null);
  const [ineBack, setIneBack] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  
  // Camera modal states
  const [cameraModal, setCameraModal] = useState<{
    isOpen: boolean;
    type: 'front' | 'back' | 'selfie';
    title: string;
  }>({
    isOpen: false,
    type: 'front',
    title: ''
  });
  
  // File input refs
  const ineFrontRef = useRef<HTMLInputElement>(null);
  const ineBackRef = useRef<HTMLInputElement>(null);
  const selfieRef = useRef<HTMLInputElement>(null);

  // Handle camera capture
  const handleCameraCapture = useCallback((base64Image: string) => {
    switch (cameraModal.type) {
      case 'front':
        setIneFront(base64Image);
        break;
      case 'back':
        setIneBack(base64Image);
        break;
      case 'selfie':
        setSelfie(base64Image);
        break;
    }
  }, [cameraModal.type]);

  // Open camera modal
  const openCamera = useCallback((type: 'front' | 'back' | 'selfie') => {
    const titles = {
      front: 'Tomar Foto - INE Frontal',
      back: 'Tomar Foto - INE Trasera',
      selfie: 'Tomar Foto - Selfie'
    };

    setCameraModal({
      isOpen: true,
      type,
      title: titles[type]
    });
  }, []);

  // Close camera modal
  const closeCameraModal = useCallback(() => {
    setCameraModal(prev => ({ ...prev, isOpen: false }));
  }, []);

  // Convert file to base64
  const fileToBase64 = useCallback((file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          // Remove data:image/jpeg;base64, prefix
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        } else {
          reject(new Error('Error al leer el archivo'));
        }
      };
      reader.onerror = () => reject(new Error('Error al leer el archivo'));
      reader.readAsDataURL(file);
    });
  }, []);

  // Handle file upload
  const handleFileUpload = useCallback(async (
    file: File | null, 
    setter: (value: string | null) => void
  ) => {
    if (!file) {
      setter(null);
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setter(base64);
    } catch (error) {
      console.error('Error processing file:', error);
      setError('Error al procesar el archivo. Asegúrate de que sea una imagen válida.');
    }
  }, [fileToBase64]);

  // Process INE validation
  const processValidation = useCallback(async () => {
    if (!ineFront || !ineBack || !selfie) {
      setError('Por favor sube todas las imágenes requeridas');
      return;
    }

    setLoading(true);
    setError(null);
    setStep('processing');

    try {
      const requestData: IneValidationRequest = {
        ine_front: ineFront,
        ine_back: ineBack,
        selfie: selfie,
        model: 'D' // Auto-detection
      };

      // TODO: Replace with actual API endpoint when tokens are available
      // For now, we'll simulate the API call
      const response = await fetch('/api/validate-ine', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const apiResponse: IneValidationResponse = await response.json();
      
      // Process and transform the response
      const result = processApiResponse(apiResponse);
      setValidationResult(result);
      setStep('results');

      if (onValidationComplete) {
        onValidationComplete(result);
      }

    } catch (error) {
      console.error('Validation error:', error);
      setError(error instanceof Error ? error.message : 'Error al validar la INE');
      setStep('upload');
    } finally {
      setLoading(false);
    }
  }, [ineFront, ineBack, selfie, onValidationComplete]);

  // Process API response into our format
  const processApiResponse = (apiResponse: IneValidationResponse): IneValidationResult => {
    const { data } = apiResponse;
    const { dataOcr, documentInformation } = data;
    
    // Extract full name
    const fullNameData = documentInformation.documentData.find(d => d.type === 'FullName');
    const fullName = fullNameData?.value || `${dataOcr.first_name} ${dataOcr.last_name} ${dataOcr.last_name2}`.trim();
    
    // Extract other data
    const curpData = documentInformation.documentData.find(d => d.type === 'PersonalNumber');
    const addressData = documentInformation.documentData.find(d => d.type === 'PermanentAddress');
    const dobData = documentInformation.documentData.find(d => d.type === 'DateOfBirth');
    const expiryData = documentInformation.documentData.find(d => d.type === 'DateOfExpiry');
    
    // Extract face matching result
    const faceMatchVerification = documentInformation.documentVerifications.find(
      v => v.key === 'Biometrics_FaceMatching'
    );
    
    // Calculate overall confidence based on verifications
    const passedVerifications = documentInformation.documentVerifications.filter(
      v => v.result === 'Ok'
    ).length;
    const totalVerifications = documentInformation.documentVerifications.length;
    const confidence = (passedVerifications / totalVerifications) * 100;
    
    return {
      isValid: data.status,
      confidence: Math.round(confidence),
      extractedData: {
        fullName,
        curp: curpData?.value || dataOcr.first_optional || '',
        dateOfBirth: dobData?.value || formatDate(dataOcr.date_birth),
        expirationDate: expiryData?.value || formatDate(dataOcr.expiration_date),
        sex: dataOcr.sex,
        address: addressData?.value || '',
        documentNumber: dataOcr.doc_number,
      },
      verifications: documentInformation.documentVerifications.map(v => ({
        category: v.category,
        name: v.name,
        result: v.result,
        confidence: v.output,
      })),
      faceMatch: {
        confidence: faceMatchVerification ? parseFloat(faceMatchVerification.output) : 0,
        result: faceMatchVerification?.result || 'Unknown',
      },
    };
  };

  // Helper function to format dates
  const formatDate = (dateStr: string): string => {
    if (dateStr.length === 6) {
      // Format YYMMDD to DD/MM/YYYY
      const year = parseInt(dateStr.substring(0, 2)) + (parseInt(dateStr.substring(0, 2)) > 30 ? 1900 : 2000);
      const month = dateStr.substring(2, 4);
      const day = dateStr.substring(4, 6);
      return `${day}/${month}/${year}`;
    }
    return dateStr;
  };

  const resetValidation = () => {
    setStep('upload');
    setIneFront(null);
    setIneBack(null);
    setSelfie(null);
    setValidationResult(null);
    setError(null);
    setCameraModal({ isOpen: false, type: 'front', title: '' });
    
    // Reset file inputs
    if (ineFrontRef.current) ineFrontRef.current.value = '';
    if (ineBackRef.current) ineBackRef.current.value = '';
    if (selfieRef.current) selfieRef.current.value = '';
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
          <i className="ph ph-identification-card text-2xl text-blue-600"></i>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Validación de INE</h1>
        <p className="text-gray-600">
          Valida la autenticidad de una credencial de elector usando IA y verificación biométrica
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex justify-center mb-8">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
            step === 'upload' ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
          }`}>
            1
          </div>
          <div className="w-16 h-px bg-gray-300"></div>
          <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
            step === 'processing' ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
          }`}>
            2
          </div>
          <div className="w-16 h-px bg-gray-300"></div>
          <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
            step === 'results' ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
          }`}>
            3
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <i className="ph ph-warning-circle text-red-500 text-xl mr-2"></i>
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      {step === 'upload' && (
        <UploadStep
          ineFront={ineFront}
          ineBack={ineBack}
          selfie={selfie}
          ineFrontRef={ineFrontRef}
          ineBackRef={ineBackRef}
          selfieRef={selfieRef}
          onFileUpload={handleFileUpload}
          onProcess={processValidation}
          onClose={onClose}
          setIneFront={setIneFront}
          setIneBack={setIneBack}
          setSelfie={setSelfie}
          onOpenCamera={openCamera}
        />
      )}

      {step === 'processing' && (
        <ProcessingStep />
      )}

      {step === 'results' && validationResult && (
        <ResultsStep
          result={validationResult}
          onReset={resetValidation}
          onClose={onClose}
        />
      )}

      {/* Camera Modal */}
      <CameraModal
        isOpen={cameraModal.isOpen}
        title={cameraModal.title}
        onCapture={handleCameraCapture}
        onClose={closeCameraModal}
      />
    </div>
  );
}

// Upload Step Component
function UploadStep({ 
  ineFront, 
  ineBack, 
  selfie, 
  ineFrontRef, 
  ineBackRef, 
  selfieRef, 
  onFileUpload, 
  onProcess,
  onClose,
  setIneFront,
  setIneBack,
  setSelfie,
  onOpenCamera
}: {
  ineFront: string | null;
  ineBack: string | null;
  selfie: string | null;
  ineFrontRef: React.RefObject<HTMLInputElement | null>;
  ineBackRef: React.RefObject<HTMLInputElement | null>;
  selfieRef: React.RefObject<HTMLInputElement | null>;
  onFileUpload: (file: File | null, setter: (value: string | null) => void) => void;
  onProcess: () => void;
  onClose?: () => void;
  setIneFront: (value: string | null) => void;
  setIneBack: (value: string | null) => void;
  setSelfie: (value: string | null) => void;
  onOpenCamera: (type: 'front' | 'back' | 'selfie') => void;
  onOpenCamera: (type: 'front' | 'back' | 'selfie') => void;
}) {
  const canProcess = ineFront && ineBack && selfie;

  return (
    <div className="space-y-6">
      {/* File Upload Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* INE Front */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            INE - Parte Frontal *
          </label>
          <div 
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              ineFront ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-blue-400'
            }`}
          >
            {ineFront ? (
              <div className="space-y-2">
                <i className="ph ph-check-circle text-green-500 text-2xl"></i>
                <p className="text-sm text-green-700">Imagen cargada</p>
                <div className="flex gap-2 justify-center">
                  <button
                    type="button"
                    onClick={() => ineFrontRef.current?.click()}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Cambiar archivo
                  </button>
                  <span className="text-xs text-gray-400">|</span>
                  <button
                    type="button"
                    onClick={() => onOpenCamera('front')}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Tomar foto
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <i className="ph ph-upload text-gray-400 text-2xl"></i>
                <p className="text-sm text-gray-600">Subir archivo o tomar foto</p>
                <p className="text-xs text-gray-500">JPG, PNG hasta 5MB</p>
                <div className="flex gap-2 justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => ineFrontRef.current?.click()}
                    className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    <i className="ph ph-upload mr-1"></i>
                    Subir
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCamera('front')}
                    className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                  >
                    <i className="ph ph-camera mr-1"></i>
                    Cámara
                  </button>
                </div>
              </div>
            )}
            <input
              ref={ineFrontRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onFileUpload(e.target.files?.[0] || null, setIneFront)}
            />
          </div>
        </div>

        {/* INE Back */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            INE - Parte Trasera *
          </label>
          <div 
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              ineBack ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-blue-400'
            }`}
          >
            {ineBack ? (
              <div className="space-y-2">
                <i className="ph ph-check-circle text-green-500 text-2xl"></i>
                <p className="text-sm text-green-700">Imagen cargada</p>
                <div className="flex gap-2 justify-center">
                  <button
                    type="button"
                    onClick={() => ineBackRef.current?.click()}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Cambiar archivo
                  </button>
                  <span className="text-xs text-gray-400">|</span>
                  <button
                    type="button"
                    onClick={() => onOpenCamera('back')}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Tomar foto
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <i className="ph ph-upload text-gray-400 text-2xl"></i>
                <p className="text-sm text-gray-600">Subir archivo o tomar foto</p>
                <p className="text-xs text-gray-500">JPG, PNG hasta 5MB</p>
                <div className="flex gap-2 justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => ineBackRef.current?.click()}
                    className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    <i className="ph ph-upload mr-1"></i>
                    Subir
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCamera('back')}
                    className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                  >
                    <i className="ph ph-camera mr-1"></i>
                    Cámara
                  </button>
                </div>
              </div>
            )}
            <input
              ref={ineBackRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onFileUpload(e.target.files?.[0] || null, setIneBack)}
            />
          </div>
        </div>

        {/* Selfie */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Selfie del Usuario *
          </label>
          <div 
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
              selfie ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-blue-400'
            }`}
            onClick={() => selfieRef.current?.click()}
          >
            {selfie ? (
              <div className="space-y-2">
                <i className="ph ph-check-circle text-green-500 text-2xl"></i>
                <p className="text-sm text-green-700">Imagen cargada</p>
                <div className="flex gap-2 justify-center">
                  <button
                    type="button"
                    onClick={() => selfieRef.current?.click()}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Cambiar archivo
                  </button>
                  <span className="text-xs text-gray-400">|</span>
                  <button
                    type="button"
                    onClick={() => onOpenCamera('selfie')}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Tomar foto
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <i className="ph ph-camera text-gray-400 text-2xl"></i>
                <p className="text-sm text-gray-600">Subir archivo o tomar selfie</p>
                <p className="text-xs text-gray-500">JPG, PNG hasta 5MB</p>
                <div className="flex gap-2 justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => selfieRef.current?.click()}
                    className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    <i className="ph ph-upload mr-1"></i>
                    Subir
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCamera('selfie')}
                    className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                  >
                    <i className="ph ph-camera mr-1"></i>
                    Selfie
                  </button>
                </div>
              </div>
            )}
            <input
              ref={selfieRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onFileUpload(e.target.files?.[0] || null, setSelfie)}
            />
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">Instrucciones importantes:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Puedes <strong>subir archivos</strong> desde tu dispositivo o <strong>tomar fotos</strong> directamente</li>
          <li>• Las imágenes deben estar bien iluminadas y enfocadas</li>
          <li>• La INE debe estar completamente visible sin reflejos</li>
          <li>• El selfie debe mostrar claramente el rostro de la persona</li>
          <li>• Todos los campos son obligatorios para continuar</li>
        </ul>
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        {onClose && (
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancelar
          </button>
        )}
        <button
          onClick={onProcess}
          disabled={!canProcess}
          className="ml-auto px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          Validar INE
        </button>
      </div>
    </div>
  );
}

// Processing Step Component
function ProcessingStep() {
  return (
    <div className="text-center py-12">
      <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mb-4"></div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">Validando Documento...</h3>
      <p className="text-gray-600 mb-4">
        Estamos procesando las imágenes y verificando la autenticidad del documento
      </p>
      <div className="max-w-md mx-auto">
        <div className="text-sm text-gray-500 space-y-2">
          <div className="flex items-center justify-center">
            <i className="ph ph-check text-green-500 mr-2"></i>
            Lectura OCR completada
          </div>
          <div className="flex items-center justify-center">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mr-2"></div>
            Verificando con fuentes oficiales...
          </div>
          <div className="flex items-center justify-center text-gray-400">
            <i className="ph ph-clock mr-2"></i>
            Comparación biométrica pendiente
          </div>
        </div>
      </div>
    </div>
  );
}

// Results Step Component
function ResultsStep({ 
  result, 
  onReset, 
  onClose 
}: { 
  result: IneValidationResult; 
  onReset: () => void;
  onClose?: () => void;
}) {
  const getStatusColor = (isValid: boolean) => {
    return isValid ? 'text-green-600 bg-green-50 border-green-200' : 'text-red-600 bg-red-50 border-red-200';
  };

  const getStatusIcon = (isValid: boolean) => {
    return isValid ? 'ph-check-circle' : 'ph-x-circle';
  };

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <div className={`border rounded-lg p-6 ${getStatusColor(result.isValid)}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <i className={`${getStatusIcon(result.isValid)} text-2xl mr-3`}></i>
            <div>
              <h3 className="text-lg font-semibold">
                {result.isValid ? 'Documento Válido' : 'Documento No Válido'}
              </h3>
              <p className="text-sm opacity-80">
                Confianza: {result.confidence}%
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{result.confidence}%</div>
            <div className="text-xs opacity-80">Precisión</div>
          </div>
        </div>
      </div>

      {/* Extracted Data */}
      <div className="bg-white border rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Datos Extraídos</h3>
        </div>
        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Nombre Completo</label>
              <p className="text-gray-900">{result.extractedData.fullName}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">CURP</label>
              <p className="text-gray-900 font-mono">{result.extractedData.curp}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Fecha de Nacimiento</label>
              <p className="text-gray-900">{result.extractedData.dateOfBirth}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Fecha de Vencimiento</label>
              <p className="text-gray-900">{result.extractedData.expirationDate}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Sexo</label>
              <p className="text-gray-900">{result.extractedData.sex}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Número de Documento</label>
              <p className="text-gray-900 font-mono">{result.extractedData.documentNumber}</p>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-500 mb-1">Dirección</label>
              <p className="text-gray-900">{result.extractedData.address || 'No disponible'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Face Match Results */}
      {result.faceMatch && (
        <div className="bg-white border rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Verificación Biométrica</h3>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Coincidencia facial</p>
                <p className="text-lg font-semibold text-gray-900">
                  {result.faceMatch.confidence.toFixed(2)}% de similitud
                </p>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                result.faceMatch.result === 'Ok' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {result.faceMatch.result === 'Ok' ? 'Coincide' : 'No coincide'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Verifications */}
      <div className="bg-white border rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Verificaciones Detalladas</h3>
        </div>
        <div className="p-6">
          <div className="space-y-3">
            {result.verifications.map((verification, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{verification.name}</p>
                  <p className="text-xs text-gray-500">{verification.category}</p>
                </div>
                <div className="flex items-center">
                  {verification.confidence && (
                    <span className="text-sm text-gray-600 mr-3">{verification.confidence}%</span>
                  )}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    verification.result === 'Ok' ? 'bg-green-100 text-green-800' : 
                    verification.result === 'Failed' ? 'bg-red-100 text-red-800' : 
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {verification.result}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <button
          onClick={onReset}
          className="px-6 py-2 text-blue-600 hover:text-blue-800 transition-colors"
        >
          Validar Otra INE
        </button>
        {onClose && (
          <button
            onClick={onClose}
            className="px-8 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
          >
            Cerrar
          </button>
        )}
      </div>
    </div>
  );
}