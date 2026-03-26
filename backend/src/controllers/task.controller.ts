import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';
import { getIO } from '../socket';

const prisma = new PrismaClient();

// Helper: broadcast a board refresh event to all room members
const emitBoardUpdate = (boardId: string) => {
  try { getIO().to(`board:${boardId}`).emit('board:updated', { boardId }); } catch { /* io not ready */ }
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { boardId, columnId, title, description, priority, dueDate, estimatedHours } = req.body;
    const userId = req.user.userId;

    // Get highest position in column
    const lastTask = await prisma.task.findFirst({
      where: { columnId },
      orderBy: { position: 'desc' }
    });
    const position = lastTask ? lastTask.position + 1024 : 1024;

    const task = await prisma.task.create({
      data: {
        boardId,
        columnId,
        title,
        description,
        priority: priority || 'Normal',
        dueDate: dueDate ? new Date(dueDate) : null,
        estimatedHours: estimatedHours ? parseFloat(estimatedHours) : null,
        position,
        createdById: userId,
      }
    });

    res.status(201).json(task);
    emitBoardUpdate(boardId);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
};

export const moveTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { columnId, position } = req.body;

    const task = await prisma.task.update({
      where: { id },
      data: {
        columnId,
        position
      }
    });

    res.json(task);
    emitBoardUpdate(task.boardId);
  } catch (error) {
    res.status(500).json({ error: 'Failed to move task' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
   try {
     const id = req.params.id as string;
     const task = await prisma.task.findUnique({ where: { id }, select: { boardId: true } });
     await prisma.task.delete({ where: { id }});
     res.json({ message: 'Task deleted' });
     if (task) emitBoardUpdate(task.boardId);
   } catch (error) {
     res.status(500).json({ error: 'Failed to delete task' });
   }
};

export const getTaskById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        assignees: { include: { user: { select: { id: true, name: true, email: true, avatarUrl: true }} } },
        comments: { include: { user: { select: { id: true, name: true, avatarUrl: true }} }, orderBy: { createdAt: 'desc' } },
        labels: { include: { label: true } }
      }
    });

    if (!task) {
      res.status(404).json({ error: 'Task not found' }); return;
    }
    res.json(task);
  } catch (error) { res.status(500).json({ error: 'Failed to fetch task' }); }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { title, description, priority, dueDate, estimatedHours } = req.body;
    
    const task = await prisma.task.update({
      where: { id },
      data: { title, description, priority, dueDate, estimatedHours }
    });
    res.json(task);
    emitBoardUpdate(task.boardId);
  } catch (error) { res.status(500).json({ error: 'Failed to update task' }); }
};

export const assignTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const taskId = req.params.id as string;
    const { userId } = req.body;

    const existing = await prisma.taskAssignee.findUnique({
      where: { taskId_userId: { taskId, userId } }
    });

    if (existing) { res.status(400).json({ error: 'User already assigned' }); return; }

    const assignee = await prisma.taskAssignee.create({
      data: { taskId, userId }
    });
    res.json(assignee);
  } catch (error) { res.status(500).json({ error: 'Failed to assign task' }); }
};

export const addComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const taskId = req.params.id as string;
    const { content } = req.body;
    const userId = req.user.userId;

    const comment = await prisma.comment.create({
      data: { taskId, userId, content },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } }
    });
    const task = await prisma.task.findUnique({ where: { id: taskId }, select: { boardId: true } });
    res.status(201).json(comment);
    if (task) emitBoardUpdate(task.boardId);
  } catch (error) { res.status(500).json({ error: 'Failed to add comment' }); }
};
