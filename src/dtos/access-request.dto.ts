import { z } from 'zod';
import type { AccessRequest } from '../types/models';

export const accessTypeSchema = z.enum(['Постійний', 'Тимчасовий', 'Разовий']);

// accessDate приймається або як повний ISO (2026-06-08T10:30:00.000Z),
// або у форматі datetime-local з ЛР1 (2026-06-08T10:30). Нормалізуємо до ISO.
const accessDateSchema = z
  .string()
  .refine((v) => !Number.isNaN(Date.parse(v)), {
    message: 'accessDate must be a valid ISO datetime string',
  })
  .transform((v) => new Date(v).toISOString());

// CreateAccessRequestRequestDto — без id; requesterId має існувати (перевіряє service).
export const createAccessRequestSchema = z
  .object({
    requesterId: z.string().uuid('requesterId must be a valid uuid'),
    accessDate: accessDateSchema,
    accessType: accessTypeSchema,
    comments: z.string().max(500, 'comments too long').optional().default(''),
  })
  .strict();

// UpdateAccessRequestRequestDto — повна заміна (PUT).
export const updateAccessRequestSchema = z
  .object({
    requesterId: z.string().uuid(),
    accessDate: accessDateSchema,
    accessType: accessTypeSchema,
    comments: z.string().max(500),
  })
  .strict();

// PatchAccessRequestRequestDto — часткове оновлення (PATCH).
export const patchAccessRequestSchema = updateAccessRequestSchema.partial().strict();

export type CreateAccessRequestRequestDto = z.infer<typeof createAccessRequestSchema>;
export type UpdateAccessRequestRequestDto = z.infer<typeof updateAccessRequestSchema>;
export type PatchAccessRequestRequestDto = z.infer<typeof patchAccessRequestSchema>;

// AccessRequestResponseDto — без внутрішнього deletedAt.
export interface AccessRequestResponseDto {
  id: string;
  requesterId: string;
  accessDate: string;
  accessType: AccessRequest['accessType'];
  comments: string;
  createdAt: string;
  updatedAt: string;
}

export function toAccessRequestResponse(entity: AccessRequest): AccessRequestResponseDto {
  return {
    id: entity.id,
    requesterId: entity.requesterId,
    accessDate: entity.accessDate,
    accessType: entity.accessType,
    comments: entity.comments,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}
