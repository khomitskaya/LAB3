import { Router } from 'express';
import { accessRequestController } from '../controllers/access-request.controller';
import { validateBody } from '../middleware/validate';
import {
  createAccessRequestSchema,
  updateAccessRequestSchema,
  patchAccessRequestSchema,
} from '../dtos/access-request.dto';
import commentRoutes from './request-comment.routes';

const router = Router();

router.get('/', accessRequestController.list);
router.get('/:id', accessRequestController.getById);
router.post('/', validateBody(createAccessRequestSchema), accessRequestController.create);
router.put('/:id', validateBody(updateAccessRequestSchema), accessRequestController.replace);
router.patch('/:id', validateBody(patchAccessRequestSchema), accessRequestController.patch);
router.delete('/:id', accessRequestController.remove);

// Вкладений ресурс: коментарі до заявки (1:N).
router.use('/:requestId/comments', commentRoutes);

export default router;
