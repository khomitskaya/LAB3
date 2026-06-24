import { userRepository } from '../repositories';
import { HttpError } from '../utils/http-error';
import { generateId, nowIso } from '../utils/id';
import {
  toUserResponse,
  type CreateUserRequestDto,
  type UpdateUserRequestDto,
  type PatchUserRequestDto,
  type UserResponseDto,
} from '../dtos/user.dto';
import type { User, ListQuery, ListResponse } from '../types/models';

// Примітивна імітація хешування (для лабораторної; не для продакшену).
function hashPassword(raw: string): string {
  return `hashed:${Buffer.from(raw).toString('base64')}`;
}

function paginateAndSort(items: User[], query: ListQuery): ListResponse<UserResponseDto> {
  const result = [...items];

  if (query.sortBy) {
    const key = query.sortBy as keyof User;
    result.sort((a, b) => {
      const av = a[key] ?? '';
      const bv = b[key] ?? '';
      if (av === bv) return 0;
      const cmp = av < bv ? -1 : 1;
      return query.sortDir === 'asc' ? cmp : -cmp;
    });
  }

  const total = result.length;
  const start = (query.page - 1) * query.pageSize;
  const pageItems = result.slice(start, start + query.pageSize);

  return {
    items: pageItems.map(toUserResponse),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}

export const userService = {
  list(query: ListQuery, role?: string): ListResponse<UserResponseDto> {
    let users = userRepository.findAll();
    if (role) users = users.filter((u) => u.role === role);
    return paginateAndSort(users, query);
  },

  getById(id: string): UserResponseDto {
    const user = userRepository.findById(id);
    if (!user) throw HttpError.notFound('User', id);
    return toUserResponse(user);
  },

  create(dto: CreateUserRequestDto): UserResponseDto {
    if (userRepository.findByEmail(dto.email)) {
      throw HttpError.conflict(`User with email "${dto.email}" already exists`);
    }
    const ts = nowIso();
    const user: User = {
      id: generateId(),
      email: dto.email,
      name: dto.name,
      role: dto.role,
      passwordHash: hashPassword(dto.password),
      createdAt: ts,
      updatedAt: ts,
      deletedAt: null,
    };
    userRepository.create(user);
    return toUserResponse(user);
  },

  replace(id: string, dto: UpdateUserRequestDto): UserResponseDto {
    const user = userRepository.findById(id);
    if (!user) throw HttpError.notFound('User', id);

    const emailOwner = userRepository.findByEmail(dto.email);
    if (emailOwner && emailOwner.id !== id) {
      throw HttpError.conflict(`User with email "${dto.email}" already exists`);
    }

    user.email = dto.email;
    user.name = dto.name;
    user.role = dto.role;
    user.passwordHash = hashPassword(dto.password);
    user.updatedAt = nowIso();
    userRepository.update(user);
    return toUserResponse(user);
  },

  patch(id: string, dto: PatchUserRequestDto): UserResponseDto {
    const user = userRepository.findById(id);
    if (!user) throw HttpError.notFound('User', id);

    if (dto.email && dto.email !== user.email) {
      const emailOwner = userRepository.findByEmail(dto.email);
      if (emailOwner && emailOwner.id !== id) {
        throw HttpError.conflict(`User with email "${dto.email}" already exists`);
      }
      user.email = dto.email;
    }
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.role !== undefined) user.role = dto.role;
    if (dto.password !== undefined) user.passwordHash = hashPassword(dto.password);
    user.updatedAt = nowIso();
    userRepository.update(user);
    return toUserResponse(user);
  },

  remove(id: string): void {
    const user = userRepository.findById(id);
    if (!user) throw HttpError.notFound('User', id);
    userRepository.softDelete(user);
  },
};
