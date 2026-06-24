import { z } from 'zod';
import type { User } from '../types/models';

export const userRoleSchema = z.enum(['admin', 'author', 'reader']);

// CreateUserRequestDto — без id, password обовʼязковий.
export const createUserSchema = z
  .object({
    email: z.string().email('email must be a valid email address'),
    name: z.string().min(2, 'name must be at least 2 chars').max(80, 'name too long'),
    role: userRoleSchema,
    password: z.string().min(6, 'password must be at least 6 chars').max(100),
  })
  .strict(); // забороняємо зайві поля

// UpdateUserRequestDto — повна заміна (PUT), без id та createdAt.
export const updateUserSchema = z
  .object({
    email: z.string().email('email must be a valid email address'),
    name: z.string().min(2).max(80),
    role: userRoleSchema,
    password: z.string().min(6).max(100),
  })
  .strict();

// PatchUserRequestDto — часткове оновлення (PATCH), усі поля опційні.
export const patchUserSchema = updateUserSchema.partial().strict();

export type CreateUserRequestDto = z.infer<typeof createUserSchema>;
export type UpdateUserRequestDto = z.infer<typeof updateUserSchema>;
export type PatchUserRequestDto = z.infer<typeof patchUserSchema>;

// UserResponseDto — те, що віддається клієнту. БЕЗ passwordHash та deletedAt.
export interface UserResponseDto {
  id: string;
  email: string;
  name: string;
  role: User['role'];
  createdAt: string;
  updatedAt: string;
}

export function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
