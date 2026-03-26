import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';

const ALLOWED_ROLES = ['Owner', 'Admin', 'Manager', 'Developer', 'Designer', 'QA', 'Member'];

const prisma = new PrismaClient();

export const createWorkspace = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;
    const userId = req.user.userId;

    const workspace = await prisma.workspace.create({
      data: {
        name,
        description,
        ownerId: userId,
        members: {
          create: {
            userId,
            role: 'Owner' // Use Owner for the creator
          }
        }
      }
    });

    res.status(201).json(workspace);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create workspace' });
  }
};

export const getWorkspaces = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.userId;
    const workspaces = await prisma.workspace.findMany({
      where: {
        members: {
          some: { userId }
        }
      },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatarUrl: true }}
          }
        }
      }
    });
    res.json(workspaces);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workspaces' });
  }
};

export const getWorkspaceById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user.userId;

    const workspace = await prisma.workspace.findFirst({
      where: {
        id,
        members: { some: { userId } }
      },
      include: {
        boards: true,
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatarUrl: true }}
          }
        }
      }
    });

    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found or unauthorized' });
      return;
    }

    res.json(workspace);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workspace' });
  }
};

export const addMemberToWorkspace = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const workspaceId = req.params.id as string;
    const { email, role = 'Member' } = req.body;
    const userId = req.user.userId;

    const workspace = await prisma.workspace.findFirst({
      where: {
        id: workspaceId,
        members: { some: { userId } }
      }
    });

    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found or unauthorized' });
      return;
    }

    const userToAdd = await prisma.user.findUnique({
      where: { email }
    });

    if (!userToAdd) {
      res.status(404).json({ error: 'User with this email not found' });
      return;
    }

    const existingMember = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: workspace.id,
          userId: userToAdd.id
        }
      }
    });

    if (existingMember) {
      res.status(400).json({ error: 'User is already a member' });
      return;
    }

    const newMember = await prisma.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: userToAdd.id,
        role
      },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } }
      }
    });

    res.status(201).json(newMember);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add member' });
  }
};

export const updateMemberRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const workspaceId = req.params.id as string;
    const targetUserId = req.params.userId as string;
    const { role } = req.body;
    const requesterId = req.user.userId;

    if (!role || !ALLOWED_ROLES.includes(role)) {
      res.status(400).json({ error: `Invalid role. Must be one of: ${ALLOWED_ROLES.join(', ')}` });
      return;
    }

    // Check requester is a member of this workspace
    const requesterMember = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId: requesterId } }
    });

    if (!requesterMember) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    // Only Owner/Admin can change other people's roles; anyone can update their own
    const canManageOthers = ['Owner', 'Admin'].includes(requesterMember.role);
    if (targetUserId !== requesterId && !canManageOthers) {
      res.status(403).json({ error: 'Only Owners and Admins can change other members\' roles' });
      return;
    }

    // Prevent demoting the workspace Owner
    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
    if (workspace?.ownerId === targetUserId && role !== 'Owner') {
      res.status(400).json({ error: 'Cannot change the role of the workspace Owner' });
      return;
    }

    const updated = await prisma.workspaceMember.update({
      where: { workspaceId_userId: { workspaceId, userId: targetUserId } },
      data: { role },
      include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update member role' });
  }
};
