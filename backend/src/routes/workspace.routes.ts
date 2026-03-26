import { Router } from 'express';
import { createWorkspace, getWorkspaces, getWorkspaceById, addMemberToWorkspace } from '../controllers/workspace.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/', createWorkspace);
router.get('/', getWorkspaces);
router.get('/:id', getWorkspaceById);
router.post('/:id/members', addMemberToWorkspace);

export default router;
