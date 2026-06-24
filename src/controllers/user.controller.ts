import type { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';
import { parseListQuery } from '../utils/query';
import type {
  CreateUserRequestDto,
  UpdateUserRequestDto,
  PatchUserRequestDto,
} from '../dtos/user.dto';

export const userController = {
  list(req: Request, res: Response, next: NextFunction): void {
    try {
      const query = parseListQuery(req.query);
      const role = typeof req.query.role === 'string' ? req.query.role : undefined;
      res.status(200).json(userService.list(query, role));
    } catch (err) {
      next(err);
    }
  },

  getById(req: Request, res: Response, next: NextFunction): void {
    try {
      res.status(200).json(userService.getById(req.params.id));
    } catch (err) {
      next(err);
    }
  },

  create(_req: Request, res: Response, next: NextFunction): void {
    try {
      const dto = res.locals.body as CreateUserRequestDto;
      res.status(201).json(userService.create(dto));
    } catch (err) {
      next(err);
    }
  },

  replace(req: Request, res: Response, next: NextFunction): void {
    try {
      const dto = res.locals.body as UpdateUserRequestDto;
      res.status(200).json(userService.replace(req.params.id, dto));
    } catch (err) {
      next(err);
    }
  },

  patch(req: Request, res: Response, next: NextFunction): void {
    try {
      const dto = res.locals.body as PatchUserRequestDto;
      res.status(200).json(userService.patch(req.params.id, dto));
    } catch (err) {
      next(err);
    }
  },

  remove(req: Request, res: Response, next: NextFunction): void {
    try {
      userService.remove(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};
