import { Router } from 'express';
import { getNotifications, getPriorityNotifications } from '../controllers/notification.controller';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/', getNotifications);
router.get('/priority', getPriorityNotifications);

export default router;
