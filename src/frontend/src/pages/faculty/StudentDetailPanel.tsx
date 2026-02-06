import { useGetStudentDetails } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Loader2, User, Mail, Phone, Calendar, Award } from 'lucide-react';
import { Principal } from '@dfinity/principal';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { Badge } from '../../components/ui/badge';
import { Status } from '../../backend';

interface StudentDetailPanelProps {
  studentPrincipal: Principal;
}

export default function StudentDetailPanel({ studentPrincipal }: StudentDetailPanelProps) {
  const { data: student, isLoading, isError } = useGetStudentDetails(studentPrincipal);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Student Details
        </CardTitle>
        <CardDescription>Detailed information and attendance records</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : isError || !student ? (
          <Alert variant="destructive">
            <AlertDescription>
              Unable to load student details. You may not have permission to view this information.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Name</p>
                  <p className="text-base font-semibold">{student.demographicInfo.name}</p>
                </div>
              </div>

              {student.demographicInfo.email && (
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Email</p>
                    <p className="text-base">{student.demographicInfo.email}</p>
                  </div>
                </div>
              )}

              {student.demographicInfo.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Phone</p>
                    <p className="text-base">{student.demographicInfo.phone}</p>
                  </div>
                </div>
              )}

              {student.demographicInfo.age && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Age</p>
                    <p className="text-base">{student.demographicInfo.age.toString()}</p>
                  </div>
                </div>
              )}

              {student.academicRecord.gpa && (
                <div className="flex items-start gap-3">
                  <Award className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">GPA</p>
                    <p className="text-base font-semibold">{student.academicRecord.gpa.toFixed(2)}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <h4 className="font-semibold mb-3">Attendance Records</h4>
              {student.attendanceRecords.length > 0 ? (
                <div className="space-y-2">
                  {student.attendanceRecords.map((record, index) => (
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
                <p className="text-sm text-muted-foreground">No attendance records yet</p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
