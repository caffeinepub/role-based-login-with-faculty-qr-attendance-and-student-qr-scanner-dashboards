import { useGetAuthorizedStudentDetails } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Loader2, User, TrendingUp } from 'lucide-react';
import { Alert, AlertDescription } from '../../components/ui/alert';
import AttendanceHistory from './AttendanceHistory';

export default function StudentDashboard() {
  const { data: student, isLoading, isError } = useGetAuthorizedStudentDetails();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !student) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Alert variant="destructive">
          <AlertDescription>
            Unable to load your student details. Please make sure you are registered as a student.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Student Dashboard</h1>
        <p className="text-muted-foreground">View your attendance records and performance</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Your Profile
            </CardTitle>
            <CardDescription>Your registered student information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Name</p>
              <p className="text-lg font-semibold">{student.demographicInfo.name}</p>
            </div>
            {student.demographicInfo.email && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p className="text-base">{student.demographicInfo.email}</p>
              </div>
            )}
            {student.academicRecord.gpa && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">GPA</p>
                <p className="text-lg font-semibold">{student.academicRecord.gpa.toFixed(2)}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance
            </CardTitle>
            <CardDescription>Your attendance history and statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <AttendanceHistory records={student.attendanceRecords} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
