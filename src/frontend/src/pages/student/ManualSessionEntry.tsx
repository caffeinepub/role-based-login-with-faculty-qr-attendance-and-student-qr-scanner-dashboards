import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Keyboard } from 'lucide-react';

interface ManualSessionEntryProps {
  onSubmit: (sessionId: string) => void;
}

export default function ManualSessionEntry({ onSubmit }: ManualSessionEntryProps) {
  const [sessionId, setSessionId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sessionId.trim()) {
      onSubmit(sessionId.trim());
      setSessionId('');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Keyboard className="h-5 w-5" />
          Manual Entry
        </CardTitle>
        <CardDescription>
          Enter the session code manually if camera is unavailable
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sessionId">Session Code</Label>
            <Input
              id="sessionId"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              placeholder="Paste or type session code"
            />
          </div>
          <Button type="submit" disabled={!sessionId.trim()} className="w-full">
            Submit Attendance
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
