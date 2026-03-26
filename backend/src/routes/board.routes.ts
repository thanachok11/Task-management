import { Router } from 'express';
import { createBoard, getBoards, getBoardById, createColumn } from '../controllers/board.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/', createBoard);
router.get('/', getBoards);
router.get('/:id', getBoardById);
router.post('/:id/columns', createColumn);

export default router;
