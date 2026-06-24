import type { Request, Response, NextFunction } from 'express';
import {
  accessRequestService,
  type AccessRequestFilters,
} from '../services/access-request.service';
import { parseListQuery } from '../utils/query';
import type {
  CreateAccessRequestRequestDto,
  UpdateAccessRequestRequestDto,
  PatchAccessRequestRequestDto,
} from '../dtos/access-request.dto';

function extractFilters(req: Request): AccessRequestFilters {
  return {
    requesterId: typeof req.query.requesterId === 'string' ? req.query.requesterId : undefined,
    accessType: typeof req.query.accessType === 'string' ? req.query.accessType : undefined,
  };
}

export const accessRequestController = {
  list(req: Request, res: Response, next: NextFunction): void {
    try {
      const query = parseListQuery(req.query);
      res.status(200).json(accessRequestService.list(query, extractFilters(req)));
    } catch (err) {
      next(err);
    }
  },

  getById(req: Request, res: Response, next: NextFunction): void {
    try {
      res.status(200).json(accessRequestService.getById(req.params.id));
    } catch (err) {
      next(err);
    }
  },

  create(_req: Request, res: Response, next: NextFunction): void {
    try {
      const dto = res.locals.body as CreateAccessRequestRequestDto;
      res.status(201).json(accessRequestService.create(dto));
    } catch (err) {
      next(err);
    }
  },

  replace(req: Request, res: Response, next: NextFunction): void {
    try {
      const dto = res.locals.body as UpdateAccessRequestRequestDto;
      res.status(200).json(accessRequestService.replace(req.params.id, dto));
    } catch (err) {
      next(err);
    }
  },

  patch(req: Request, res: Response, next: NextFunction): void {
    try {
      const dto = res.locals.body as PatchAccessRequestRequestDto;
      res.status(200).json(accessRequestService.patch(req.params.id, dto));
    } catch (err) {
      next(err);
    }
  },

  remove(req: Request, res: Response, next: NextFunction): void {
    try {
      accessRequestService.remove(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};
