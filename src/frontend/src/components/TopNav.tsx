import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from './ui/button';
import { GraduationCap, LogOut, QrCode, LayoutDashboard } from 'lucide-react';
import { ExtendedUserRole } from '../backend';

export default function TopNav() {
  const navigate = useNavigate();
  const { identity, clear } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const role = userProfile?.role;

  const handleSignOut = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/' });
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/assets/generated/app-logo.dim_512x512.png"
              alt="Campus Attendance"
              className="h-10 w-10"
            />
            <span className="text-xl font-bold text-foreground">Campus Attendance</span>
          </div>

          <nav className="flex items-center gap-4">
            {role === ExtendedUserRole.faculty && (
              <Button
                variant="ghost"
                onClick={() => navigate({ to: '/faculty' })}
                className="gap-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
            )}

            {role === ExtendedUserRole.student && (
              <>
                <Button
                  variant="ghost"
                  onClick={() => navigate({ to: '/student' })}
                  className="gap-2"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate({ to: '/student/scanner' })}
                  className="gap-2"
                >
                  <QrCode className="h-4 w-4" />
                  Scanner
                </Button>
              </>
            )}

            <div className="flex items-center gap-3 ml-4 pl-4 border-l border-border">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium">{userProfile?.name}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
