import { z } from 'zod';

// Email validation schema with comprehensive checks
export const emailSchema = z
  .string()
  .min(1, "L'email est requis")
  .email("Veuillez entrer une adresse email valide")
  .refine((email) => {
    // Additional validation for common email patterns
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  }, "Format d'email invalide")
  .refine((email) => {
    // Check for common disposable email domains
    const disposableDomains = [
      '10minutemail.com',
      'tempmail.org',
      'guerrillamail.com',
      'mailinator.com',
      'throwaway.email'
    ];
    const domain = email.split('@')[1]?.toLowerCase();
    return !disposableDomains.includes(domain);
  }, "Les adresses email temporaires ne sont pas autorisées");

// Password validation schema
export const passwordSchema = z
  .string()
  .min(8, "Le mot de passe doit contenir au moins 8 caractères")
  .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
  .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
  .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre")
  .regex(/[^A-Za-z0-9]/, "Le mot de passe doit contenir au moins un caractère spécial");

// Full name validation schema
export const fullNameSchema = z
  .string()
  .min(2, "Le nom doit contenir au moins 2 caractères")
  .max(50, "Le nom ne peut pas dépasser 50 caractères")
  .regex(/^[a-zA-ZÀ-ÿ\s'-]+$/, "Le nom ne peut contenir que des lettres, espaces, apostrophes et tirets");

// Sign up form validation schema
export const signUpSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"]
});

// Sign in form validation schema
export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Le mot de passe est requis")
});

// Email validation function for real-time checking
export const validateEmail = (email: string): { isValid: boolean; error?: string } => {
  try {
    emailSchema.parse(email);
    return { isValid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { isValid: false, error: error.errors[0]?.message };
    }
    return { isValid: false, error: "Email invalide" };
  }
};

// Password strength checker
export const getPasswordStrength = (password: string): {
  score: number;
  feedback: string[];
  color: string;
} => {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) score += 1;
  else feedback.push("Au moins 8 caractères");

  if (/[A-Z]/.test(password)) score += 1;
  else feedback.push("Une majuscule");

  if (/[a-z]/.test(password)) score += 1;
  else feedback.push("Une minuscule");

  if (/[0-9]/.test(password)) score += 1;
  else feedback.push("Un chiffre");

  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  else feedback.push("Un caractère spécial");

  const colors = ['red', 'orange', 'yellow', 'lightgreen', 'green'];
  const color = colors[Math.min(score, 4)] || 'red';

  return { score, feedback, color };
};