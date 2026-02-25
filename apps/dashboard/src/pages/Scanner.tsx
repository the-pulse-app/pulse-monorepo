import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ArrowLeft, Camera, X } from 'lucide-react';
import jsQR from 'jsqr';
import { useOrderAdminControllerScanOrderItem } from '@pulse/api-client/react';
import { toast } from 'sonner';

export function Scanner() {
  const params = useParams({ from: '/$activityId/scanner' });
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedTicket, setScannedTicket] = useState<any>(null);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [isProcessingQR, setIsProcessingQR] = useState(false);
  const scanningIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const scanTicketMutation = useOrderAdminControllerScanOrderItem();

  useEffect(() => {
    checkPermissionsAndStartCamera();
    return () => {
      stopCamera();
      stopScanning();
    };
  }, []);

  const checkPermissionsAndStartCamera = async () => {
    try {
      if (navigator.permissions) {
        const permission = await navigator.permissions.query({
          name: 'camera' as PermissionName,
        });

        if (permission.state === 'granted') {
          setHasPermission(true);
          startCamera();
        } else if (permission.state === 'denied') {
          setHasPermission(false);
          setError(
            'Acceso a la cámara denegado. Permite el acceso para continuar.',
          );
        } else {
          startCamera();
        }
      } else {
        startCamera();
      }
    } catch (error) {
      startCamera();
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setHasPermission(true);

        videoRef.current
          .play()
          .then(() => {
            startScanning();
          })
          .catch(() => {
            startScanning();
          });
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
      tracks.forEach((track) => track.stop());
    }
  };

  const startScanning = () => {
    if (isScanning) return;

    setIsScanning(true);

    scanningIntervalRef.current = setInterval(() => {
      scanForQR();
    }, 500);
  };

  const stopScanning = () => {
    if (scanningIntervalRef.current) {
      clearInterval(scanningIntervalRef.current);
      scanningIntervalRef.current = null;
    }
    setIsScanning(false);
  };

  const scanForQR = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context || video.videoWidth === 0 || video.videoHeight === 0) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const qrCode = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert',
    });

    if (qrCode) {
      handleQRDetected(qrCode.data);
    }
  };

  const handleQRDetected = async (qrData: string) => {
    stopScanning();
    setIsProcessingQR(true);

    try {
      const ticketData = JSON.parse(qrData);

      if (
        !ticketData.orderId ||
        !ticketData.itemId ||
        !ticketData.ticketNumber ||
        !ticketData.sellableId ||
        !ticketData.userId ||
        !ticketData.activityId
      ) {
        throw new Error(
          'El código QR no tiene la información requerida del ticket',
        );
      }

      if (ticketData.activityId !== params.activityId) {
        throw new Error('Este código QR no pertenece a esta actividad');
      }

      const result = await scanTicketMutation.mutateAsync({
        data: {
          orderId: ticketData.orderId,
          orderItemId: ticketData.itemId,
          sellableId: ticketData.sellableId,
          userId: ticketData.userId,
          activityId: ticketData.activityId,
        },
      });

      setScannedTicket(result);
      setShowSuccessOverlay(true);

      toast.success('¡Ticket válido!', {
        description: `${result.message} - ${result.ticket.sellableName}`,
        duration: 4000,
      });
    } catch (error: any) {
      if (error.message?.includes('JSON')) {
        toast.error('Código QR inválido', {
          description: 'Formato no reconocido',
        });
      } else if (error.response?.data?.message) {
        toast.error('Error de validación', {
          description: error.response.data.message,
        });
      } else {
        toast.error('Error al procesar QR', {
          description: error.message || 'No se pudo procesar el código QR',
        });
      }

      setTimeout(() => {
        startScanning();
      }, 1500);
    } finally {
      setIsProcessingQR(false);
    }
  };

  const handleBack = () => {
    navigate({ to: `/activities/${params.activityId}` });
  };

  const handleCloseSuccess = () => {
    setShowSuccessOverlay(false);
    setScannedTicket(null);
    startScanning();
  };

  if (hasPermission === false) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Camera className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">
              Acceso a la cámara requerido
            </h2>
            <p className="text-muted-foreground mb-4">
              {error ||
                'Necesitamos acceso a tu cámara para escanear códigos QR.'}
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
          <div className="w-10" />
        </div>
      </div>
      <div className="absolute inset-0">
        {hasPermission && (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
          </>
        )}
        {hasPermission && (
          <div className="absolute inset-0 z-10">
            <div className="absolute inset-0 bg-black/50" />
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
              <p className="text-white/70 text-sm mt-2">
                Preparando el escáner
              </p>
            </div>
          </div>
        )}

        {/* Processing Overlay */}
        {isProcessingQR && (
          <div className="absolute inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center">
            <Card className="w-full max-w-md mx-4">
              <CardContent className="p-6 text-center">
                <LoadingSpinner size="lg" text="Validando ticket" />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Success Overlay */}
        {showSuccessOverlay && scannedTicket && (
          <div
            className="absolute inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center"
            onClick={handleCloseSuccess}
          >
            <Card
              className="w-full max-w-md mx-4 border-green-200 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCloseSuccess}
                className="absolute top-2 right-2 h-8 w-8 p-0 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
              <CardContent className="p-6 text-center space-y-4">
                <h2 className="text-xl font-semibold text-green-600">
                  ¡Ticket Válido!
                </h2>
                <p className="text-muted-foreground">{scannedTicket.message}</p>
                <div className="bg-muted rounded-lg p-4 space-y-3">
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Ítem:</span>
                      <span className="text-right flex-1 ml-2">
                        {scannedTicket.ticket.sellableName}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Escaneado:</span>
                      <span className="text-right">
                        {new Date(
                          scannedTicket.ticket.scannedAt,
                        ).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">ID de orden:</span>
                      <span className="font-mono text-xs">
                        {scannedTicket.ticket.orderId.slice(0, 8)}...
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Toca fuera o el X para continuar escaneando
                </p>
              </CardContent>
            </Card>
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
