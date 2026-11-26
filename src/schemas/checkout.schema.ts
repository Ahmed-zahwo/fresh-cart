import { z } from "zod";

const egyptianPhoneRegex = /^(?:01[0125][0-9]{8}|20(?:10|11|12|15)[0-9]{8})$/;

export const checkoutSchema = z.object({
  city: z
    .string()
    .trim()
    .min(1, "City is required"),

  details: z
    .string()
    .trim()
    .min(1, "Street address is required"),

  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(egyptianPhoneRegex, "Enter a valid Egyptian phone number"),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
