import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';

const prisma = new PrismaClient();

export const createBoard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { workspaceId, name, description, color, isPrivate } = req.body;
    const userId = req.user.userId;

    const board = await prisma.board.create({
      data: {
        workspaceId,
        name,
        description,
        color,
        isPrivate,
        createdById: userId,
        columns: {
           create: [
             { name: 'To Do', position: 1000 },
             { name: 'In Progress', position: 2000 },
             { name: 'Done', position: 3000 }
           ]
        }
      }
    });

    res.status(201).json(board);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create board' });
  }
};

export const getBoards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { workspaceId } = req.query;
    if (!workspaceId) {
      res.status(400).json({ error: 'Workspace ID required' });
      return;
    }
    const boards = await prisma.board.findMany({
      where: { workspaceId: String(workspaceId) }
    });
    res.json(boards);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch boards' });
  }
};

export const getBoardById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const board = await prisma.board.findUnique({
      where: { id },
      include: {
        columns: {
          orderBy: { position: 'asc' },
          include: {
            tasks: {
               orderBy: { position: 'asc' },
               include: {
                 assignees: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
                 labels: { include: { label: true } }
               }
            }
          }
        }
      }
    });
    
    if (!board) {
      res.status(404).json({ error: 'Board not found' });
      return;
    }
    res.json(board);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch board' });
  }
};

export const createColumn = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const boardId = req.params.id as string;
    const { name } = req.body;
    
    const lastCol = await prisma.column.findFirst({
      where: { boardId },
      orderBy: { position: 'desc' }
    });
    
    const position = lastCol ? lastCol.position + 1000 : 1000;
    
    const column = await prisma.column.create({
      data: {
        boardId,
        name,
        position
      }
    });
    res.status(201).json(column);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create column' });
  }
};
