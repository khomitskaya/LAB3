import { accessRequestRepository, userRepository } from '../repositories';
import type { AccessRequestFilters } from '../repositories';
import { HttpError } from '../utils/http-error';
import { generateId, nowIso } from '../utils/id';
import {
  toAccessRequestResponse,
  type CreateAccessRequestRequestDto,
  type UpdateAccessRequestRequestDto,
  type PatchAccessRequestRequestDto,
  type AccessRequestResponseDto,
} from '../dtos/access-request.dto';
import type { AccessRequest, ListQuery, ListResponse } from '../types/models';

export type { AccessRequestFilters };

function assertRequesterExists(requesterId: string): void {
  const user = userRepository.findById(requesterId);
  if (!user) {
    throw HttpError.badRequest(
      `requesterId "${requesterId}" does not reference an existing user`,
      [{ field: 'requesterId', message: 'referenced user not found' }],
    );
  }
}

export const accessRequestService = {
  list(query: ListQuery, filters: AccessRequestFilters): ListResponse<AccessRequestResponseDto> {
    const { items, total } = accessRequestRepository.findMany(query, filters);
    return {
      items: items.map(toAccessRequestResponse),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  },

  getById(id: string): AccessRequestResponseDto {
    const entity = accessRequestRepository.findById(id);
    if (!entity) throw HttpError.notFound('AccessRequest', id);
    return toAccessRequestResponse(entity);
  },

  create(dto: CreateAccessRequestRequestDto): AccessRequestResponseDto {
    assertRequesterExists(dto.requesterId);
    const ts = nowIso();
    const entity: AccessRequest = {
      id: generateId(),
      requesterId: dto.requesterId,
      accessDate: dto.accessDate,
      accessType: dto.accessType,
      comments: dto.comments,
      createdAt: ts,
      updatedAt: ts,
      deletedAt: null,
    };
    accessRequestRepository.create(entity);
    return toAccessRequestResponse(entity);
  },

  replace(id: string, dto: UpdateAccessRequestRequestDto): AccessRequestResponseDto {
    const entity = accessRequestRepository.findById(id);
    if (!entity) throw HttpError.notFound('AccessRequest', id);
    assertRequesterExists(dto.requesterId);

    entity.requesterId = dto.requesterId;
    entity.accessDate = dto.accessDate;
    entity.accessType = dto.accessType;
    entity.comments = dto.comments;
    entity.updatedAt = nowIso();
    accessRequestRepository.update(entity);
    return toAccessRequestResponse(entity);
  },

  patch(id: string, dto: PatchAccessRequestRequestDto): AccessRequestResponseDto {
    const entity = accessRequestRepository.findById(id);
    if (!entity) throw HttpError.notFound('AccessRequest', id);

    if (dto.requesterId !== undefined) {
      assertRequesterExists(dto.requesterId);
      entity.requesterId = dto.requesterId;
    }
    if (dto.accessDate !== undefined) entity.accessDate = dto.accessDate;
    if (dto.accessType !== undefined) entity.accessType = dto.accessType;
    if (dto.comments !== undefined) entity.comments = dto.comments;
    entity.updatedAt = nowIso();
    accessRequestRepository.update(entity);
    return toAccessRequestResponse(entity);
  },

  remove(id: string): void {
    const entity = accessRequestRepository.findById(id);
    if (!entity) throw HttpError.notFound('AccessRequest', id);
    accessRequestRepository.softDelete(entity);
  },
};
