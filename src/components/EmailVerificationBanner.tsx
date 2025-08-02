import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Mail, AlertCircle, CheckCircle } from 'lucide-react';

const EmailVerificationBanner = () => {
  const { user, isEmailVerified } = useAuth();
  const [isResending, setIsResending] = useState(false);
  const { toast } = useToast();

  if (!user || isEmailVerified) {
    return null;
  }

  const resendVerificationEmail = async () => {
    if (!user?.email) return;
    
    setIsResending(true);
    
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: user.email,
      options: {
        emailRedirectTo: `${window.location.origin}/`
      }
    });

    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de renvoyer l'email de vérification. Veuillez réessayer.",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Email envoyé",
        description: "Un nouvel email de vérification a été envoyé à votre adresse.",
      });
    }
    
    setIsResending(false);
  };

  return (
    <Alert className="mb-4 border-orange-200 bg-orange-50">
      <AlertCircle className="h-4 w-4 text-orange-600" />
      <AlertDescription className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-orange-600" />
          <span className="text-orange-800">
            Votre email n'est pas encore vérifié. Vérifiez votre boîte de réception et cliquez sur le lien de confirmation.
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={resendVerificationEmail}
          disabled={isResending}
          className="ml-4 border-orange-300 text-orange-700 hover:bg-orange-100"
        >
          {isResending ? "Envoi..." : "Renvoyer l'email"}
        </Button>
      </AlertDescription>
    </Alert>
  );
};

export default EmailVerificationBanner;