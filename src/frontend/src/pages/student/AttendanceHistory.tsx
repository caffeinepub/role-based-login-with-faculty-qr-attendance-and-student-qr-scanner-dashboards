import { AttendanceRecord, Status } from '../../backend';
import { Badge } from '../../components/ui/badge';
import { Calendar, CheckCircle2, Clock, XCircle } from 'lucide-react';

interface AttendanceHistoryProps {
  records: AttendanceRecord[];
}

export default function AttendanceHistory({ records }: AttendanceHistoryProps) {
  const presentCount = records.filter((r) => r.status === Status.present).length;
  const lateCount = records.filter((r) => r.status === Status.late).length;
  const totalCount = records.length;
  const attendanceRate = totalCount > 0 ? ((presentCount + lateCount) / totalCount) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center p-4 bg-muted/50 rounded-lg">
          <CheckCircle2 className="h-6 w-6 mx-auto mb-2 text-green-600" />
          <p className="text-2xl font-bold">{presentCount}</p>
          <p className="text-xs text-muted-foreground">Present</p>
        </div>
        <div className="text-center p-4 bg-muted/50 rounded-lg">
          <Clock className="h-6 w-6 mx-auto mb-2 text-yellow-600" />
          <p className="text-2xl font-bold">{lateCount}</p>
          <p className="text-xs text-muted-foreground">Late</p>
        </div>
        <div className="text-center p-4 bg-muted/50 rounded-lg">
          <Calendar className="h-6 w-6 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{attendanceRate.toFixed(0)}%</p>
          <p className="text-xs text-muted-foreground">Rate</p>
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-3">Recent Attendance</h4>
        {records.length > 0 ? (
          <div className="space-y-2">
            {records
              .slice()
              .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
              .map((record, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">Session {record.sessionId.slice(0, 20)}...</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(Number(record.timestamp) / 1000000).toLocaleString()}
                    </p>
                  </div>
                  <Badge
                    variant={
                      record.status === Status.present
                        ? 'default'
                        : record.status === Status.late
                        ? 'secondary'
                        : 'destructive'
                    }
                  >
                    {record.status}
                  </Badge>
                </div>
              ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <XCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No attendance records yet</p>
            <p className="text-sm">Scan a QR code to mark your attendance</p>
          </div>
        )}
      </div>
    </div>
  );
}
