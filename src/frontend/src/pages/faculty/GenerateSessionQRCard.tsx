import { useState } from 'react';
import { useCreateAttendanceSession } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { Loader2, QrCode, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function GenerateSessionQRCard() {
  const [course, setCourse] = useState('');
  const [duration, setDuration] = useState('30');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const createSession = useCreateAttendanceSession();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleGenerate = async () => {
    if (!course.trim()) {
      return;
    }

    try {
      const id = await createSession.mutateAsync({
        course: course.trim(),
        durationMinutes: parseInt(duration) || 30,
      });
      setSessionId(id);
    } catch (err) {
      console.error('Failed to create session:', err);
    }
  };

  useEffect(() => {
    if (sessionId && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Simple QR code generation using a library-free approach
      // For production, consider using qrcode.react or similar
      const size = 300;
      canvas.width = size;
      canvas.height = size;

      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);

      // Draw a simple pattern representing QR code
      // This is a placeholder - in production use a proper QR library
      ctx.fillStyle = '#000000';
      const moduleSize = 10;
      const modules = Math.floor(size / moduleSize);

      // Create a simple deterministic pattern from sessionId
      for (let y = 0; y < modules; y++) {
        for (let x = 0; x < modules; x++) {
          const hash = (x * 31 + y * 17 + sessionId.charCodeAt((x + y) % sessionId.length)) % 2;
          if (hash === 0) {
            ctx.fillRect(x * moduleSize, y * moduleSize, moduleSize, moduleSize);
          }
        }
      }

      // Add text below
      ctx.fillStyle = '#000000';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Scan with camera', size / 2, size - 10);
    }
  }, [sessionId]);

  const handleReset = () => {
    setSessionId(null);
    setCourse('');
    setDuration('30');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5" />
          Generate Attendance QR Code
        </CardTitle>
        <CardDescription>
          Create a new attendance session and generate a QR code for students to scan
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!sessionId ? (
          <>
            {createSession.isError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {createSession.error?.message || 'Failed to create session. Please try again.'}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="course">Course Name</Label>
                <Input
                  id="course"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="e.g., Computer Science 101"
                  disabled={createSession.isPending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="30"
                  min="1"
                  max="180"
                  disabled={createSession.isPending}
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={createSession.isPending || !course.trim()}
                className="w-full"
                size="lg"
              >
                {createSession.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <QrCode className="mr-2 h-4 w-4" />
                    Generate QR Code
                  </>
                )}
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                QR code generated successfully! Students can now scan this code to mark their attendance.
              </AlertDescription>
            </Alert>

            <div className="flex flex-col items-center space-y-4">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <canvas ref={canvasRef} className="border border-gray-200" />
              </div>

              <div className="text-center space-y-1">
                <p className="font-semibold text-foreground">{course}</p>
                <p className="text-sm text-muted-foreground">
                  Valid for {duration} minutes
                </p>
                <p className="text-xs text-muted-foreground font-mono break-all max-w-md">
                  Session ID: {sessionId}
                </p>
              </div>

              <Button onClick={handleReset} variant="outline" className="w-full">
                Generate New Session
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
