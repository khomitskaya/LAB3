import { Router } from 'express';
import { requestCommentController } from '../controllers/request-comment.controller';
import { validateBody } from '../middleware/validate';
import { createRequestCommentSchema } from '../dtos/request-comment.dto';

// mergeParams: щоб бачити :requestId з батьківського роутера access-requests.
const router = Router({ mergeParams: true });

router.get('/', requestCommentController.listByRequest);
router.post('/', validateBody(createRequestCommentSchema), requestCommentController.create);

export default router;
