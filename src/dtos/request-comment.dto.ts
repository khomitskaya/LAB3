import { z } from 'zod';
import type { RequestComment } from '../types/models';

// CreateRequestCommentRequestDto — requestId береться з URL, не з тіла.
export const createRequestCommentSchema = z
  .object({
    authorName: z.string().min(2, 'authorName must be at least 2 chars').max(80),
    body: z.string().min(1, 'body is required').max(1000),
  })
  .strict();

export type CreateRequestCommentRequestDto = z.infer<typeof createRequestCommentSchema>;

export interface RequestCommentResponseDto {
  id: string;
  requestId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export function toRequestCommentResponse(entity: RequestComment): RequestCommentResponseDto {
  return {
    id: entity.id,
    requestId: entity.requestId,
    authorName: entity.authorName,
    body: entity.body,
    createdAt: entity.createdAt,
  };
}
