import { useState, useEffect } from 'react';
import { useQRScanner } from '../../qr-code/useQRScanner';
import { useScanAttendance } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
import { Loader2, QrCode, CheckCircle2, AlertCircle, Camera, CameraOff } from 'lucide-react';
import ManualSessionEntry from './ManualSessionEntry';

export default function StudentScanner() {
  const {
    qrResults,
    isScanning,
    isActive,
    error: cameraError,
    isLoading: cameraLoading,
    canStartScanning,
    startScanning,
    stopScanning,
    videoRef,
    canvasRef,
    clearResults,
  } = useQRScanner({
    facingMode: 'environment',
    scanInterval: 100,
    maxResults: 1,
  });

  const scanAttendance = useScanAttendance();
  const [scanStatus, setScanStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (qrResults.length > 0 && !scanAttendance.isPending) {
      const sessionId = qrResults[0].data;
      handleScan(sessionId);
    }
  }, [qrResults]);

  const handleScan = async (sessionId: string) => {
    try {
      await scanAttendance.mutateAsync(sessionId);
      setScanStatus('success');
      setStatusMessage('Attendance marked successfully!');
      clearResults();
      stopScanning();
    } catch (err: any) {
      setScanStatus('error');
      const errorMsg = err.message || 'Failed to mark attendance';
      if (errorMsg.includes('expired')) {
        setStatusMessage('This session has expired. Please scan a new QR code.');
      } else if (errorMsg.includes('Invalid')) {
        setStatusMessage('Invalid QR code. Please scan a valid attendance QR code.');
      } else if (errorMsg.includes('Unauthorized')) {
        setStatusMessage('You are not authorized to mark attendance for this session.');
      } else {
        setStatusMessage(errorMsg);
      }
      clearResults();
    }
  };

  const handleStartScanning = async () => {
    setScanStatus('idle');
    setStatusMessage('');
    await startScanning();
  };

  const handleStopScanning = async () => {
    await stopScanning();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Attendance Scanner</h1>
        <p className="text-muted-foreground">Scan QR codes to mark your attendance</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              QR Code Scanner
            </CardTitle>
            <CardDescription>Point your camera at the attendance QR code</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {scanStatus === 'success' && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Success!</AlertTitle>
                <AlertDescription>{statusMessage}</AlertDescription>
              </Alert>
            )}

            {scanStatus === 'error' && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{statusMessage}</AlertDescription>
              </Alert>
            )}

            {cameraError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Camera Error</AlertTitle>
                <AlertDescription>{cameraError.message}</AlertDescription>
              </Alert>
            )}

            {!isActive && !cameraError && (
              <div className="text-center py-8 space-y-4">
                <CameraOff className="h-16 w-16 mx-auto text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">Camera is not active</p>
                <Button
                  onClick={handleStartScanning}
                  disabled={!canStartScanning || cameraLoading}
                  size="lg"
                  className="gap-2"
                >
                  {cameraLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Initializing...
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4" />
                      Open Scanner
                    </>
                  )}
                </Button>
              </div>
            )}

            {isActive && (
              <div className="space-y-4">
                <div className="relative w-full bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '4/3' }}>
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    playsInline
                    muted
                    autoPlay
                  />
                  {isScanning && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-48 h-48 border-4 border-primary rounded-lg animate-pulse" />
                    </div>
                  )}
                </div>
                <canvas ref={canvasRef} style={{ display: 'none' }} />

                <div className="flex gap-2">
                  <Button
                    onClick={handleStopScanning}
                    disabled={cameraLoading}
                    variant="outline"
                    className="flex-1"
                  >
                    Stop Scanner
                  </Button>
                </div>

                {scanAttendance.isPending && (
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Processing attendance...</span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <ManualSessionEntry onSubmit={handleScan} />
      </div>
    </div>
  );
}
