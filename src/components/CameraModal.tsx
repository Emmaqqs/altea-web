"use client";

import { useRef, useState, useCallback, useEffect } from 'react';

interface CameraModalProps {
  isOpen: boolean;
  title: string;
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

export default function CameraModal({ isOpen, title, onCapture, onClose }: CameraModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  // Start camera
  const startCamera = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Stop any existing stream
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('No se pudo acceder a la cámara. Asegúrate de dar permisos y que tu dispositivo tenga cámara.');
    } finally {
      setIsLoading(false);
    }
  }, [stream, facingMode]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream]);

  // Capture photo
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to base64
    canvas.toBlob((blob) => {
      if (!blob) return;
      
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          // Remove data:image/jpeg;base64, prefix
          const base64 = reader.result.split(',')[1];
          onCapture(base64);
          handleClose();
        }
      };
      reader.readAsDataURL(blob);
    }, 'image/jpeg', 0.9);
  }, [onCapture]);

  // Handle modal close
  const handleClose = useCallback(() => {
    stopCamera();
    onClose();
  }, [stopCamera, onClose]);

  // Toggle camera (front/back)
  const toggleCamera = useCallback(() => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  }, []);

  // Start camera when modal opens
  useEffect(() => {
    if (isOpen && !stream) {
      startCamera();
    }
  }, [isOpen, stream, startCamera]);

  // Restart camera when facing mode changes
  useEffect(() => {
    if (isOpen && stream) {
      startCamera();
    }
  }, [facingMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-600">Asegúrate de que la imagen esté bien iluminada y enfocada</p>
          </div>
          <button
            onClick={handleClose}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        {/* Camera Area */}
        <div className="relative bg-gray-900">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-white">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-2"></div>
                <p>Iniciando cámara...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-white p-6">
              <div className="text-center">
                <i className="ph ph-camera-slash text-4xl mb-3 text-red-400"></i>
                <p className="text-red-300 mb-4">{error}</p>
                <button
                  onClick={startCamera}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Intentar de nuevo
                </button>
              </div>
            </div>
          )}

          <video
            ref={videoRef}
            className="w-full h-80 object-cover bg-gray-900"
            playsInline
            muted
            style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
          />

          {/* Camera Controls Overlay */}
          {stream && !error && (
            <div className="absolute inset-0 pointer-events-none">
              {/* Guidelines */}
              <div className="absolute inset-4 border-2 border-white border-dashed rounded-lg opacity-30"></div>
              
              {/* Corner indicators */}
              <div className="absolute top-6 left-6 w-6 h-6 border-t-2 border-l-2 border-white"></div>
              <div className="absolute top-6 right-6 w-6 h-6 border-t-2 border-r-2 border-white"></div>
              <div className="absolute bottom-6 left-6 w-6 h-6 border-b-2 border-l-2 border-white"></div>
              <div className="absolute bottom-6 right-6 w-6 h-6 border-b-2 border-r-2 border-white"></div>
            </div>
          )}

          {/* Camera Switch Button */}
          {stream && !error && 'mediaDevices' in navigator && (
            <button
              onClick={toggleCamera}
              className="absolute top-4 right-4 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-all pointer-events-auto"
              title="Cambiar cámara"
            >
              <i className="ph ph-camera-rotate-clockwise text-lg"></i>
            </button>
          )}
        </div>

        {/* Controls */}
        <div className="p-4 bg-gray-50">
          <div className="flex justify-center items-center gap-4">
            <button
              onClick={handleClose}
              className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            
            <button
              onClick={capturePhoto}
              disabled={!stream || error !== null}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center gap-2"
            >
              <i className="ph ph-camera text-lg"></i>
              Capturar Foto
            </button>
          </div>

          {/* Instructions */}
          <div className="mt-4 text-center text-sm text-gray-600">
            <p>Mantén el documento o rostro centrado dentro del marco y haz clic en "Capturar Foto"</p>
          </div>
        </div>
      </div>

      {/* Hidden canvas for photo capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}