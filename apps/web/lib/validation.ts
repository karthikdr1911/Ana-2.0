import { z } from 'zod';

export const emailSchema = z.string().email('Please enter a valid email address');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100, 'Password must be at most 100 characters')
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
    'Password must contain at least one uppercase letter, one lowercase letter, and one number'
  );

export const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be at most 30 characters')
  .regex(
    /^[a-zA-Z0-9_]+$/,
    'Username can only contain letters, numbers, and underscores'
  );

export const userSchema = z.object({
  email: emailSchema,
  name: z.string().min(1, 'Name is required'),
  image: z.string().url('Invalid URL').optional(),
});

export const messageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty'),
  role: z.enum(['user', 'assistant']),
  timestamp: z.date().optional().default(() => new Date()),
});

export const conversationSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  messages: z.array(messageSchema).default([]),
  createdAt: z.date().optional().default(() => new Date()),
  updatedAt: z.date().optional().default(() => new Date()),
});

export const settingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  notifications: z.boolean().default(true),
  timezone: z.string().default('America/New_York'),
  language: z.string().default('en'),
});

export const fileUploadSchema = z.object({
  name: z.string().min(1, 'File name is required'),
  type: z.string().min(1, 'File type is required'),
  size: z.number().max(10 * 1024 * 1024, 'File size must be less than 10MB'),
});

export const searchQuerySchema = z.object({
  query: z.string().min(1, 'Search query cannot be empty'),
  filters: z.record(z.any()).optional(),
  limit: z.number().min(1).max(100).default(10),
  offset: z.number().min(0).default(0),
});

export const paginationSchema = z.object({
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const idSchema = z.string().uuid('Invalid ID format');

export const errorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
  details: z.any().optional(),
});

export type ErrorType = z.infer<typeof errorSchema>;
