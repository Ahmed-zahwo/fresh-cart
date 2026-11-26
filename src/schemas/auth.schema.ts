
import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(3, "Full name must be at least 3 characters")
  .regex(
    /^[\p{L}\s]+$/u,
    "Full name must contain letters only"
  );

export const emailSchema = z.email("Please enter a valid email address");

export const egyptianPhoneSchema = z
  .string()
  .regex(
    /^(?:01[0125][0-9]{8}|20(?:10|11|12|15)[0-9]{8})$/,
    "Enter a valid Egyptian phone number"
  );

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(
    /[^A-Za-z0-9]/,
    "Password must contain at least one special character"
  );

export const signupSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: egyptianPhoneSchema,
    password: passwordSchema,
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password"),
    termsAccepted: z.boolean().refine((accepted) => accepted === true, {
      message: "You must accept the Terms of Service and Privacy Policy",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export type SignupFormValues = z.infer<typeof signupSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
