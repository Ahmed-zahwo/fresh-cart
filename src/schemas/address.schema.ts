import { z } from "zod";

import { egyptianPhoneSchema } from "@/schemas/auth.schema";

export const addressFormSchema = z.object({
  name: z.string().trim().min(1, "Address name is required"),
  details: z.string().trim().min(1, "Street address is required"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .pipe(egyptianPhoneSchema),
  city: z.string().trim().min(1, "City is required"),
});

export type AddressFormValues = z.infer<typeof addressFormSchema>;
