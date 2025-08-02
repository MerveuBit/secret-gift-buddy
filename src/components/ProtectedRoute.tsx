import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, Mail } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  requireEmailVerification?: boolean;
  requireAdmin?: boolean;
  fallbackPath?: string;
}

const ProtectedRoute = ({ 
  children, 
  requireAuth = false,
  requireEmailVerification = false,
  requireAdmin = false,
  fallbackPath = '/auth'
}: ProtectedRouteProps) => {
  const { user, loading, isEmailVerified, isAdmin } = useAuth();

  // Show loading spinner while checking auth status
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Check if authentication is required
  if (requireAuth && !user) {
    return <Navigate to={fallbackPath} replace />;
  }

  // Check if email verification is required
  if (requireEmailVerification && user && !isEmailVerified) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Alert className="border-orange-200 bg-orange-50">
            <Mail className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              <div className="space-y-4">
                <p>
                  Vous devez vérifier votre adresse email avant d'accéder à cette section.
                </p>
                <p className="text-sm">
                  Vérifiez votre boîte de réception et cliquez sur le lien de confirmation que nous vous avons envoyé.
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.reload()}
                    className="border-orange-300 text-orange-700 hover:bg-orange-100"
                  >
                    Actualiser la page
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = '/'}
                    className="border-orange-300 text-orange-700 hover:bg-orange-100"
                  >
                    Retour à l'accueil
                  </Button>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Check if admin privileges are required
  if (requireAdmin && user && !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              <div className="space-y-4">
                <p>
                  Vous n'avez pas les permissions nécessaires pour accéder à cette section.
                </p>
                <p className="text-sm">
                  Seuls les administrateurs peuvent accéder à cette page.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/'}
                  className="border-red-300 text-red-700 hover:bg-red-100"
                >
                  Retour à l'accueil
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // If all checks pass, render the protected content
  return <>{children}</>;
};

export default ProtectedRoute;