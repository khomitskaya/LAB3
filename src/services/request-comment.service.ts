import { requestCommentRepository, accessRequestRepository } from '../repositories';
import { HttpError } from '../utils/http-error';
import { generateId, nowIso } from '../utils/id';
import {
  toRequestCommentResponse,
  type CreateRequestCommentRequestDto,
  type RequestCommentResponseDto,
} from '../dtos/request-comment.dto';
import type { RequestComment } from '../types/models';

function assertRequestExists(requestId: string): void {
  const req = accessRequestRepository.findById(requestId);
  if (!req) throw HttpError.notFound('AccessRequest', requestId);
}

export const requestCommentService = {
  listByRequest(requestId: string): RequestCommentResponseDto[] {
    assertRequestExists(requestId);
    return requestCommentRepository.findByRequest(requestId).map(toRequestCommentResponse);
  },

  create(requestId: string, dto: CreateRequestCommentRequestDto): RequestCommentResponseDto {
    assertRequestExists(requestId);
    const entity: RequestComment = {
      id: generateId(),
      requestId,
      authorName: dto.authorName,
      body: dto.body,
      createdAt: nowIso(),
    };
    requestCommentRepository.create(entity);
    return toRequestCommentResponse(entity);
  },

  getById(id: string): RequestCommentResponseDto {
    const entity = requestCommentRepository.findById(id);
    if (!entity) throw HttpError.notFound('RequestComment', id);
    return toRequestCommentResponse(entity);
  },
};
