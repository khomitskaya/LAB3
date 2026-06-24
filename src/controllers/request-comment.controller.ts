import type { Request, Response, NextFunction } from 'express';
import { requestCommentService } from '../services/request-comment.service';
import type { CreateRequestCommentRequestDto } from '../dtos/request-comment.dto';

export const requestCommentController = {
  listByRequest(req: Request, res: Response, next: NextFunction): void {
    try {
      res.status(200).json({ items: requestCommentService.listByRequest(req.params.requestId) });
    } catch (err) {
      next(err);
    }
  },

  create(req: Request, res: Response, next: NextFunction): void {
    try {
      const dto = res.locals.body as CreateRequestCommentRequestDto;
      res.status(201).json(requestCommentService.create(req.params.requestId, dto));
    } catch (err) {
      next(err);
    }
  },
};
