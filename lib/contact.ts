import { z } from "zod";
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(100),
  email: z.email("Please enter a valid email.").max(254),
  subject: z.string().trim().min(3, "Please add a subject.").max(160),
  message: z
    .string()
    .trim()
    .min(20, "Please write at least 20 characters.")
    .max(5000),
  website: z.string().max(0, "Unable to submit this message.").optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;
