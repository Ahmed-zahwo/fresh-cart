import { z } from "zod";

import { emailSchema, passwordSchema } from "@/schemas/auth.schema";

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const verifyResetCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Enter the 6-digit verification code.")
    .regex(/^\d{6}$/, "The verification code must be exactly 6 digits."),
});

export type VerifyResetCodeFormValues = z.infer<typeof verifyResetCodeSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
