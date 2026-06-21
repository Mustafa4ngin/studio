import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  company: z.string().trim(),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "That email looks off"),
  status: z.enum(["active", "paused", "archived"]),
  rate: z.union([z.number().nonnegative(), z.nan()]).nullable().optional(),
});

export const projectSchema = z.object({
  clientId: z.string().min(1, "Pick a client"),
  name: z.string().trim().min(1, "Name is required"),
  summary: z.string().trim(),
  status: z.enum(["active", "on-hold", "completed"]),
  dueDate: z.string(),
  budget: z.union([z.number().nonnegative(), z.nan()]).nullable().optional(),
});

export const lineItemSchema = z.object({
  id: z.string(),
  description: z.string().trim().min(1, "Add a description"),
  qty: z.number().positive("Qty has to be above 0"),
  rate: z.number().nonnegative("Rate can't be negative"),
});

export const invoiceSchema = z.object({
  clientId: z.string().min(1, "Pick a client"),
  projectId: z.string(),
  status: z.enum(["draft", "sent", "paid"]),
  issuedOn: z.string().min(1, "Issue date is required"),
  dueOn: z.string().min(1, "Due date is required"),
  notes: z.string(),
  items: z.array(lineItemSchema).min(1, "Add at least one line"),
});

export type ClientFormValues = z.infer<typeof clientSchema>;
export type ProjectFormValues = z.infer<typeof projectSchema>;
export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
