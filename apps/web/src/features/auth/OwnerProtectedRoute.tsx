import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthProvider';

export function OwnerProtectedRoute() {
  const { status } = useAuth();
  if (status === 'loading') {
    return <main className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Checking your session…</main>;
  }
  if (status !== 'authenticated') return <Navigate to="/sign-in" replace />;
  return <Outlet />;
}
