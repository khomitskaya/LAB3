import { z } from 'zod';
import type { ListQuery } from '../types/models';

// Coerce-схема для query-параметрів пагінації/сортування.
const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
});

// Парсить query у строго типізований ListQuery. Невалідні значення → дефолти.
export function parseListQuery(query: unknown): ListQuery {
  const parsed = listQuerySchema.safeParse(query);
  if (!parsed.success) {
    return { page: 1, pageSize: 10, sortDir: 'desc' };
  }
  return parsed.data;
}
