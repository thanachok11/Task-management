import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { setIO } from './socket';
import authRoutes from './routes/auth.routes';
import workspaceRoutes from './routes/workspace.routes';
import boardRoutes from './routes/board.routes';
import taskRoutes from './routes/task.routes';

dotenv.config();

const app    = express();
const server = http.createServer(app);
const port   = process.env.PORT || 5001;

const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

setIO(io);

// Socket.io connection handler
io.on('connection', (socket) => {
  // Join a board-specific room so events are scoped per board
  socket.on('join-board', (boardId: string) => {
    socket.join(`board:${boardId}`);
  });

  socket.on('leave-board', (boardId: string) => {
    socket.leave(`board:${boardId}`);
  });

  socket.on('disconnect', () => { /* cleanup handled by socket.io */ });
});

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth',       authRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/boards',     boardRoutes);
app.use('/api/tasks',      taskRoutes);

app.get('/', (_req, res) => { res.send('ProTasker API is running'); });
app.get('/api/health', (_req, res) => { res.json({ status: 'ok' }); });

server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
