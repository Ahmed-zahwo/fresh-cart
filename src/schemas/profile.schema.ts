
import { z } from "zod";

import {
  emailSchema,
  egyptianPhoneSchema,
  nameSchema,
  passwordSchema,
} from "@/schemas/auth.schema";

export const profileDetailsSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: egyptianPhoneSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    password: passwordSchema,
    confirmPassword: z
      .string()
      .min(1, "Please confirm your new password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ProfileDetailsFormValues = z.infer<typeof profileDetailsSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
