import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import AppShell from './components/AppShell';
import Entry from './pages/Entry';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentScanner from './pages/student/StudentScanner';
import RequireAuth from './components/auth/RequireAuth';
import RequireRole from './components/auth/RequireRole';
import { ExtendedUserRole } from './backend';

// Root layout component
function RootLayout() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  // Only show AppShell for authenticated users
  if (!isAuthenticated) {
    return <Entry />;
  }

  return <AppShell />;
}

// Root route with AppShell layout
const rootRoute = createRootRoute({
  component: RootLayout,
});

// Entry/Login route
const entryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Entry,
});

// Faculty dashboard route
const facultyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/faculty',
  component: () => (
    <RequireAuth>
      <RequireRole requiredRole={ExtendedUserRole.faculty}>
        <FacultyDashboard />
      </RequireRole>
    </RequireAuth>
  ),
});

// Student dashboard route
const studentDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/student',
  component: () => (
    <RequireAuth>
      <RequireRole requiredRole={ExtendedUserRole.student}>
        <StudentDashboard />
      </RequireRole>
    </RequireAuth>
  ),
});

// Student scanner route
const studentScannerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/student/scanner',
  component: () => (
    <RequireAuth>
      <RequireRole requiredRole={ExtendedUserRole.student}>
        <StudentScanner />
      </RequireRole>
    </RequireAuth>
  ),
});

const routeTree = rootRoute.addChildren([
  entryRoute,
  facultyRoute,
  studentDashboardRoute,
  studentScannerRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
