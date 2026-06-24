import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { validateBody } from '../middleware/validate';
import { createUserSchema, updateUserSchema, patchUserSchema } from '../dtos/user.dto';

const router = Router();

router.get('/', userController.list);
router.get('/:id', userController.getById);
router.post('/', validateBody(createUserSchema), userController.create);
router.put('/:id', validateBody(updateUserSchema), userController.replace);
router.patch('/:id', validateBody(patchUserSchema), userController.patch);
router.delete('/:id', userController.remove);

export default router;
