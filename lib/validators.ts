import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email(),
  password: z.string().min(8, "Use at least 8 characters")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().optional()
});

export const passwordEntrySchema = z.object({
  websiteName: z.string().min(1, "Website name is required"),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  username: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  password: z.string().min(1, "Password is required"),
  categoryId: z.string().optional(),
  category: z.string().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).default([]),
  favorite: z.boolean().default(false),
  archived: z.boolean().default(false)
});

export const categorySchema = z.object({
  name: z.string().min(2),
  color: z.string().default("#14746f")
});

export const generatorSchema = z.object({
  length: z.number().min(8).max(128).default(18),
  uppercase: z.boolean().default(true),
  lowercase: z.boolean().default(true),
  numbers: z.boolean().default(true),
  symbols: z.boolean().default(true),
  excludeSimilar: z.boolean().default(true),
  excludeAmbiguous: z.boolean().default(false),
  memorable: z.boolean().default(false)
});