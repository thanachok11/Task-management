import { Router } from 'express';
import { createTask, moveTask, deleteTask, getTaskById, updateTask, assignTask, addComment } from '../controllers/task.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/', createTask);
router.get('/:id', getTaskById);
router.patch('/:id/move', moveTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);
router.post('/:id/assign', assignTask);
router.post('/:id/comments', addComment);

export default router;
