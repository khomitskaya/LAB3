import { Router } from 'express';
import userRoutes from './user.routes';
import accessRequestRoutes from './access-request.routes';

const router = Router();

router.use('/users', userRoutes);
router.use('/access-requests', accessRequestRoutes);

export default router;
