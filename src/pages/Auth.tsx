import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/useAuth';
import { signUpSchema, signInSchema, getPasswordStrength, validateEmail } from '@/lib/validation';
import { Gift, User, Mail, Lock, Eye, EyeOff, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import type { z } from 'zod';

type SignUpFormData = z.infer<typeof signUpSchema>;
type SignInFormData = z.infer<typeof signInSchema>;

const Auth = () => {
  const { user, signIn, signUp, resetPassword, loading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const [emailValidation, setEmailValidation] = useState<{ isValid: boolean; error?: string }>({ isValid: true });
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, feedback: [], color: 'red' });

  // Form configurations
  const signInForm = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    mode: 'onChange'
  });

  const signUpForm = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    mode: 'onChange'
  });

  // Redirect if already authenticated
  if (user) {
    return <Navigate to="/" replace />;
  }

  // Real-time email validation
  const handleEmailChange = (email: string, form: 'signIn' | 'signUp') => {
    const validation = validateEmail(email);
    setEmailValidation(validation);
    
    if (form === 'signIn') {
      signInForm.setValue('email', email);
    } else {
      signUpForm.setValue('email', email);
    }
  };

  // Real-time password strength checking
  const handlePasswordChange = (password: string) => {
    const strength = getPasswordStrength(password);
    setPasswordStrength(strength);
    signUpForm.setValue('password', password);
  };

  const handleSignIn = async (data: SignInFormData) => {
    setIsLoading(true);
    await signIn(data.email, data.password);
    setIsLoading(false);
  };

  const handleSignUp = async (data: SignUpFormData) => {
    setIsLoading(true);
    await signUp(data.email, data.password, data.fullName);
    setIsLoading(false);
  };

  const handleResetPassword = async (email: string) => {
    if (!validateEmail(email).isValid) {
      return;
    }
    setIsLoading(true);
    await resetPassword(email);
    setIsLoading(false);
    setShowResetForm(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/20 via-background to-secondary/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <Gift className="w-6 h-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl">Bienvenue</CardTitle>
            <CardDescription>
              Connectez-vous ou créez un compte pour participer à l'échange
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="signin" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Connexion</TabsTrigger>
              <TabsTrigger value="signup">Inscription</TabsTrigger>
            </TabsList>
            
            <TabsContent value="signin">
              <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="votre@email.com"
                      className={`pl-10 ${
                        signInForm.formState.errors.email ? 'border-red-500' : 
                        emailValidation.isValid && signInForm.watch('email') ? 'border-green-500' : ''
                      }`}
                      {...signInForm.register('email')}
                      onChange={(e) => handleEmailChange(e.target.value, 'signIn')}
                    />
                    {signInForm.watch('email') && (
                      <div className="absolute right-3 top-3">
                        {emailValidation.isValid ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                    )}
                  </div>
                  {signInForm.formState.errors.email && (
                    <p className="text-sm text-red-500">{signInForm.formState.errors.email.message}</p>
                  )}
                  {!emailValidation.isValid && emailValidation.error && (
                    <p className="text-sm text-red-500">{emailValidation.error}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="signin-password">Mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signin-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className={`pl-10 pr-10 ${
                        signInForm.formState.errors.password ? 'border-red-500' : ''
                      }`}
                      {...signInForm.register('password')}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  {signInForm.formState.errors.password && (
                    <p className="text-sm text-red-500">{signInForm.formState.errors.password.message}</p>
                  )}
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading || !signInForm.formState.isValid}
                >
                  {isLoading ? "Connexion..." : "Se connecter"}
                </Button>

                <div className="text-center">
                  <Button
                    type="button"
                    variant="link"
                    className="text-sm text-muted-foreground"
                    onClick={() => setShowResetForm(true)}
                  >
                    Mot de passe oublié ?
                  </Button>
                </div>
              </form>

              {/* Password Reset Form */}
              {showResetForm && (
                <div className="mt-4 p-4 border rounded-lg bg-muted/50">
                  <h3 className="text-sm font-medium mb-2">Réinitialiser le mot de passe</h3>
                  <div className="space-y-2">
                    <Input
                      type="email"
                      placeholder="Votre adresse email"
                      id="reset-email"
                      className={emailValidation.isValid ? '' : 'border-red-500'}
                      onChange={(e) => {
                        const validation = validateEmail(e.target.value);
                        setEmailValidation(validation);
                      }}
                    />
                    {!emailValidation.isValid && emailValidation.error && (
                      <p className="text-sm text-red-500">{emailValidation.error}</p>
                    )}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          const email = (document.getElementById('reset-email') as HTMLInputElement)?.value;
                          if (email) handleResetPassword(email);
                        }}
                        disabled={isLoading || !emailValidation.isValid}
                      >
                        {isLoading ? "Envoi..." : "Envoyer"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowResetForm(false)}
                      >
                        Annuler
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="signup">
              <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Nom complet</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="Votre nom complet"
                      className={`pl-10 ${
                        signUpForm.formState.errors.fullName ? 'border-red-500' : ''
                      }`}
                      {...signUpForm.register('fullName')}
                    />
                  </div>
                  {signUpForm.formState.errors.fullName && (
                    <p className="text-sm text-red-500">{signUpForm.formState.errors.fullName.message}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="votre@email.com"
                      className={`pl-10 ${
                        signUpForm.formState.errors.email ? 'border-red-500' : 
                        emailValidation.isValid && signUpForm.watch('email') ? 'border-green-500' : ''
                      }`}
                      {...signUpForm.register('email')}
                      onChange={(e) => handleEmailChange(e.target.value, 'signUp')}
                    />
                    {signUpForm.watch('email') && (
                      <div className="absolute right-3 top-3">
                        {emailValidation.isValid ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                    )}
                  </div>
                  {signUpForm.formState.errors.email && (
                    <p className="text-sm text-red-500">{signUpForm.formState.errors.email.message}</p>
                  )}
                  {!emailValidation.isValid && emailValidation.error && (
                    <p className="text-sm text-red-500">{emailValidation.error}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className={`pl-10 pr-10 ${
                        signUpForm.formState.errors.password ? 'border-red-500' : ''
                      }`}
                      {...signUpForm.register('password')}
                      onChange={(e) => handlePasswordChange(e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  {signUpForm.formState.errors.password && (
                    <p className="text-sm text-red-500">{signUpForm.formState.errors.password.message}</p>
                  )}
                  
                  {/* Password Strength Indicator */}
                  {signUpForm.watch('password') && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Force du mot de passe:</span>
                        <Progress 
                          value={(passwordStrength.score / 5) * 100} 
                          className="flex-1 h-2"
                          style={{ 
                            '--progress-background': passwordStrength.color 
                          } as React.CSSProperties}
                        />
                      </div>
                      {passwordStrength.feedback.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          Manque: {passwordStrength.feedback.join(', ')}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-confirm-password">Confirmer le mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className={`pl-10 pr-10 ${
                        signUpForm.formState.errors.confirmPassword ? 'border-red-500' : ''
                      }`}
                      {...signUpForm.register('confirmPassword')}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  {signUpForm.formState.errors.confirmPassword && (
                    <p className="text-sm text-red-500">{signUpForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>

                {/* Email verification notice */}
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Un email de vérification sera envoyé à votre adresse pour confirmer votre compte.
                  </AlertDescription>
                </Alert>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading || !signUpForm.formState.isValid || passwordStrength.score < 4}
                >
                  {isLoading ? "Inscription..." : "Créer un compte"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;