import { z } from 'zod';

/**
 * Input Validation Schemas
 * All user inputs should be validated against these schemas
 */

// Sanitization helper - removes potentially dangerous characters
const sanitizeString = (str: string) => {
  return str
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove inline event handlers
    .trim();
};

// Custom string validator with sanitization
const sanitizedString = (options?: { min?: number; max?: number; optional?: boolean }) => {
  let schema = z.string();

  if (options?.min) {
    schema = schema.min(options.min);
  }
  if (options?.max) {
    schema = schema.max(options.max);
  }

  // Apply sanitization transform after constraints
  const transformedSchema = schema.transform(sanitizeString);

  if (options?.optional) {
    return transformedSchema.optional();
  }

  return transformedSchema;
};

// UUID validation
const uuidSchema = z.string().uuid();

// Task validation
export const taskCreateSchema = z.object({
  title: sanitizedString({ min: 1, max: 255 }),
  description: sanitizedString({ max: 1000, optional: true }),
  tags: sanitizedString({ max: 500, optional: true }),
  estimated_time: z.number().int().min(1).max(10080), // 1 minute to 1 week
  state: z.enum(['new', 'done']),
  deadline: z.string().datetime(),
  user_id: uuidSchema,
  global_order: z.number().int().min(0),
});

export const taskUpdateSchema = taskCreateSchema.partial().omit({ user_id: true });

// Collection validation
export const collectionCreateSchema = z.object({
  name: sanitizedString({ min: 1, max: 100 }),
  user_id: uuidSchema,
  parent_id: uuidSchema.optional(),
  collection_type: z.enum(['system', 'user']),
  collection_key: z.enum(['backlog', 'this_sprint', 'success', 'activity']).optional(),
  display_order: z.number().int().min(0).max(999999),
  color: sanitizedString({ max: 10, optional: true }),
  icon: sanitizedString({ max: 50, optional: true }),
  is_expanded: z.boolean(),
});

export const collectionUpdateSchema = collectionCreateSchema.partial().omit({ user_id: true });

// Task Collection validation
export const taskCollectionCreateSchema = z.object({
  task_id: uuidSchema,
  collection_id: uuidSchema,
  user_id: uuidSchema,
  display_order: z.number().int().min(0).max(999999),
  added_at: z.string().datetime().optional(),
});

// Success validation
export const successCreateSchema = z.object({
  title: sanitizedString({ min: 1, max: 255 }),
  tags: sanitizedString({ max: 500, optional: true }),
  success_date: z.string().datetime(),
  display_order: z.number().int().min(0).max(999999),
  user_id: uuidSchema,
});

export const successUpdateSchema = successCreateSchema.partial().omit({ user_id: true });

// Note validation
export const noteCreateSchema = z.object({
  content: sanitizedString({ min: 1, max: 2000 }),
  user_id: uuidSchema,
});

export const noteUpdateSchema = noteCreateSchema.partial().omit({ user_id: true });

// Note Collection validation
export const noteCollectionCreateSchema = z.object({
  note_id: uuidSchema,
  collection_id: uuidSchema,
  user_id: uuidSchema,
  display_order: z.number().int().min(0).max(999999),
  added_at: z.string().datetime().optional(),
});

// Activity validation
export const activityCreateSchema = z.object({
  title: sanitizedString({ min: 1, max: 255 }),
  description: sanitizedString({ max: 1000, optional: true }),
  location: sanitizedString({ max: 500, optional: true }),
  persons: sanitizedString({ max: 500, optional: true }),
  tags: sanitizedString({ max: 500, optional: true }),
  display_order: z.number().int().min(0).max(999999).optional(),
  user_id: uuidSchema,
});

export const activityUpdateSchema = activityCreateSchema.partial().omit({ user_id: true });

// Activity Plan validation
export const activityPlanCreateSchema = z.object({
  activity_id: uuidSchema,
  planned_date: z.string().datetime(),
  user_id: uuidSchema,
});

/**
 * Validation helper function
 * Validates data against a schema and throws a descriptive error if validation fails
 */
export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map(issue =>
        `${issue.path.join('.')}: ${issue.message}`
      ).join(', ');
      throw new Error(`Validation failed: ${issues}`);
    }
    throw error;
  }
}

/**
 * Safe validation that returns success/error result
 */
export function safeValidateInput<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const issues = result.error.issues.map(issue =>
    `${issue.path.join('.')}: ${issue.message}`
  ).join(', ');

  return { success: false, error: issues };
}
