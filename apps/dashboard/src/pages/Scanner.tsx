import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Camera, ScanLine } from 'lucide-react';

export function Scanner() {
  const params = useParams({ from: '/$activityId/scanner' });
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Use back camera if available
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setHasPermission(true);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('No se pudo acceder a la cámara. Asegúrate de dar permisos.');
      setHasPermission(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  const handleBack = () => {
    navigate({ to: `/activities/${params.activityId}` });
  };

  const handleScanComplete = (data: string) => {
    // TODO: Process the scanned QR code data
    // For now, just show an alert
    alert(`QR escaneado: ${data}`);
  };

  if (hasPermission === false) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Camera className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">Acceso a la cámara requerido</h2>
            <p className="text-muted-foreground mb-4">
              {error || 'Necesitamos acceso a tu cámara para escanear códigos QR.'}
            </p>
            <div className="space-y-2">
              <Button onClick={startCamera} className="w-full">
                Intentar de nuevo
              </Button>
              <Button variant="outline" onClick={handleBack} className="w-full">
                Volver
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center justify-between p-4 pt-12">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="h-10 w-10 p-0 text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-white font-semibold">Escanear QR</h1>
          <div className="w-10" /> {/* Spacer */}
        </div>
      </div>

      {/* Camera Container */}
      <div className="absolute inset-0">
        {hasPermission && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        )}

        {/* Scanning Interface Overlay - Only show when camera is ready */}
        {hasPermission && (
          <div className="absolute inset-0 z-10">
            {/* Dark overlay with viewfinder cutout */}
            <div className="absolute inset-0 bg-black/50" />

            {/* Center scanning frame */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                {/* Main scanning square */}
                <div className="w-72 h-72 relative">
                  {/* Clear center area */}
                  <div className="absolute inset-4 bg-transparent border-2 border-white/30 rounded-xl" />

                  {/* Corner brackets */}
                  <div className="absolute top-0 left-0 w-12 h-12">
                    <div className="w-full h-1 bg-white rounded-full" />
                    <div className="w-1 h-full bg-white rounded-full" />
                  </div>
                  <div className="absolute top-0 right-0 w-12 h-12">
                    <div className="w-full h-1 bg-white rounded-full ml-auto" />
                    <div className="w-1 h-full bg-white rounded-full ml-auto" />
                  </div>
                  <div className="absolute bottom-0 left-0 w-12 h-12">
                    <div className="w-1 h-full bg-white rounded-full" />
                    <div className="w-full h-1 bg-white rounded-full mt-auto" />
                  </div>
                  <div className="absolute bottom-0 right-0 w-12 h-12">
                    <div className="w-1 h-full bg-white rounded-full ml-auto" />
                    <div className="w-full h-1 bg-white rounded-full mt-auto" />
                  </div>

                  {/* Animated scanning line */}
                  <div className="absolute inset-4 overflow-hidden rounded-xl">
                    <div
                      className="absolute w-full h-0.5 bg-green-400 shadow-lg shadow-green-400/50"
                      style={{
                        animation: 'scan 2s ease-in-out infinite',
                      }}
                    />
                  </div>
                </div>

                {/* Instructions below frame */}
                <div className="mt-8 text-center">
                  <p className="text-white text-lg font-medium mb-2">
                    Escanear código QR
                  </p>
                  <p className="text-white/80 text-sm">
                    Posiciona el código dentro del marco
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading indicator when camera is initializing */}
        {hasPermission === null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black z-30">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-6" />
              <p className="text-white text-lg">Iniciando cámara...</p>
              <p className="text-white/70 text-sm mt-2">Preparando el escáner</p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes scan {
          0% {
            top: 0;
            opacity: 1;
          }
          50% {
            top: calc(100% - 2px);
            opacity: 0.8;
          }
          100% {
            top: 0;
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}