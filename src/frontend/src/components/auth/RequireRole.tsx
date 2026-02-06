import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { ExtendedUserRole } from '../../backend';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Button } from '../ui/button';
import { useNavigate } from '@tanstack/react-router';
import { Loader2 } from 'lucide-react';

interface RequireRoleProps {
  children: React.ReactNode;
  requiredRole: ExtendedUserRole;
}

export default function RequireRole({ children, requiredRole }: RequireRoleProps) {
  const { data: userProfile, isLoading, isFetched } = useGetCallerUserProfile();
  const navigate = useNavigate();

  if (isLoading || !isFetched) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const userRole = userProfile?.role;

  if (!userRole || userRole !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Access Denied</AlertTitle>
            <AlertDescription className="mt-2">
              You do not have permission to access this page. This area is restricted to{' '}
              {requiredRole === ExtendedUserRole.faculty ? 'faculty' : 'student'} users only.
            </AlertDescription>
          </Alert>
          <Button
            onClick={() => navigate({ to: '/' })}
            className="w-full mt-4"
            variant="outline"
          >
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
