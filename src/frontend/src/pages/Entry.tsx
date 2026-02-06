import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import {
  useGetCallerUserProfile,
  useSaveCallerUserProfile,
  useRegisterStudent,
} from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Loader2, GraduationCap, Users, AlertCircle } from 'lucide-react';
import { ExtendedUserRole } from '../backend';

export default function Entry() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();
  const registerStudent = useRegisterStudent();

  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<ExtendedUserRole | null>(null);
  const [error, setError] = useState('');

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;
  const showRoleSelection = isAuthenticated && userProfile && !userProfile.role;

  useEffect(() => {
    if (userProfile?.role) {
      if (userProfile.role === ExtendedUserRole.faculty) {
        navigate({ to: '/faculty' });
      } else if (userProfile.role === ExtendedUserRole.student) {
        navigate({ to: '/student' });
      }
    }
  }, [userProfile, navigate]);

  const handleLogin = async () => {
    setError('');
    try {
      await login();
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    }
  };

  const handleSaveName = async () => {
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    setError('');
    try {
      await saveProfile.mutateAsync({
        name: name.trim(),
        role: undefined,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to save profile. Please try again.');
    }
  };

  const handleRoleSelection = async (role: ExtendedUserRole) => {
    setError('');
    setSelectedRole(role);

    try {
      if (role === ExtendedUserRole.student) {
        await registerStudent.mutateAsync({
          name: userProfile?.name || '',
          age: undefined,
          email: undefined,
          gender: undefined,
          phone: undefined,
        });
      }

      await saveProfile.mutateAsync({
        name: userProfile?.name || '',
        role,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to set role. Please try again.');
      setSelectedRole(null);
    }
  };

  if (profileLoading || !isFetched) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: 'url(/assets/generated/login-bg.dim_1600x900.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <img
            src="/assets/generated/app-logo.dim_512x512.png"
            alt="Campus Attendance"
            className="h-20 w-20 mx-auto mb-4"
          />
          <h1 className="text-3xl font-bold text-foreground mb-2">Campus Attendance</h1>
          <p className="text-muted-foreground">Streamlined attendance tracking for modern education</p>
        </div>

        {!isAuthenticated && (
          <Card>
            <CardHeader>
              <CardTitle>Welcome</CardTitle>
              <CardDescription>Sign in to access your attendance portal</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Button
                onClick={handleLogin}
                disabled={loginStatus === 'logging-in'}
                className="w-full"
                size="lg"
              >
                {loginStatus === 'logging-in' ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {showProfileSetup && (
          <Card>
            <CardHeader>
              <CardTitle>Welcome!</CardTitle>
              <CardDescription>Please tell us your name to get started</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  disabled={saveProfile.isPending}
                />
              </div>
              <Button
                onClick={handleSaveName}
                disabled={saveProfile.isPending || !name.trim()}
                className="w-full"
              >
                {saveProfile.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Continue'
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {showRoleSelection && (
          <Card>
            <CardHeader>
              <CardTitle>Select Your Role</CardTitle>
              <CardDescription>Choose how you'll be using the attendance system</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="grid gap-4">
                <Button
                  variant="outline"
                  className="h-auto py-6 flex flex-col items-center gap-3"
                  onClick={() => handleRoleSelection(ExtendedUserRole.faculty)}
                  disabled={saveProfile.isPending || registerStudent.isPending}
                >
                  {selectedRole === ExtendedUserRole.faculty ? (
                    <Loader2 className="h-8 w-8 animate-spin" />
                  ) : (
                    <>
                      <GraduationCap className="h-8 w-8" />
                      <div className="text-center">
                        <div className="font-semibold">Faculty</div>
                        <div className="text-xs text-muted-foreground">
                          Generate QR codes and manage attendance
                        </div>
                      </div>
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  className="h-auto py-6 flex flex-col items-center gap-3"
                  onClick={() => handleRoleSelection(ExtendedUserRole.student)}
                  disabled={saveProfile.isPending || registerStudent.isPending}
                >
                  {selectedRole === ExtendedUserRole.student ? (
                    <Loader2 className="h-8 w-8 animate-spin" />
                  ) : (
                    <>
                      <Users className="h-8 w-8" />
                      <div className="text-center">
                        <div className="font-semibold">Student</div>
                        <div className="text-xs text-muted-foreground">
                          Scan QR codes and track your attendance
                        </div>
                      </div>
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
