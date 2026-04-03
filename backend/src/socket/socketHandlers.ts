import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { sessions, messages, codeSnapshots } from '../routes/sessions';
import { User } from '../models/User';

interface AuthenticatedSocket extends Socket {
  user?: User;
}

interface WebRTCSignal {
  type: 'offer' | 'answer' | 'ice-candidate';
  signal: any;
  targetUserId: string;
}

export const setupSocketHandlers = (io: Server) => {
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication token required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as User;
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.user?.email} connected`);

    socket.on('join-session', (sessionId: string) => {
      const session = sessions.find(s => s.id === sessionId);
      if (!session) {
        socket.emit('error', 'Session not found');
        return;
      }

      if (session.mentorId !== socket.user?.id && session.studentId !== socket.user?.id) {
        socket.emit('error', 'Access denied');
        return;
      }

      socket.join(sessionId);
      socket.emit('joined-session', { sessionId, user: socket.user });
      
      socket.to(sessionId).emit('user-joined', {
        user: socket.user,
        userId: socket.user?.id
      });
    });

    socket.on('send-message', (data: { sessionId: string; content: string }) => {
      const { sessionId, content } = data;
      
      const session = sessions.find(s => s.id === sessionId);
      if (!session) {
        socket.emit('error', 'Session not found');
        return;
      }

      if (session.mentorId !== socket.user?.id && session.studentId !== socket.user?.id) {
        socket.emit('error', 'Access denied');
        return;
      }

      const message = {
        id: Date.now().toString(),
        sessionId,
        userId: socket.user?.id!,
        content,
        timestamp: new Date(),
        userName: socket.user?.name
      };

      messages.push(message);
      
      io.to(sessionId).emit('new-message', message);
    });

    socket.on('code-change', (data: { sessionId: string; code: string; language: string }) => {
      const { sessionId, code, language } = data;
      
      const session = sessions.find(s => s.id === sessionId);
      if (!session) {
        socket.emit('error', 'Session not found');
        return;
      }

      if (session.mentorId !== socket.user?.id && session.studentId !== socket.user?.id) {
        socket.emit('error', 'Access denied');
        return;
      }

      const snapshot = {
        id: Date.now().toString(),
        sessionId,
        code,
        language,
        timestamp: new Date(),
        userId: socket.user?.id!
      };

      codeSnapshots.push(snapshot);
      
      socket.to(sessionId).emit('code-update', {
        code,
        language,
        userId: socket.user?.id
      });
    });

    socket.on('cursor-position', (data: { sessionId: string; position: number }) => {
      const { sessionId, position } = data;
      
      const session = sessions.find(s => s.id === sessionId);
      if (!session) return;

      if (session.mentorId !== socket.user?.id && session.studentId !== socket.user?.id) return;

      socket.to(sessionId).emit('cursor-update', {
        position,
        userId: socket.user?.id
      });
    });

    socket.on('webrtc-signal', (data: WebRTCSignal) => {
      const { targetUserId, signal, type } = data;
      
      const targetSocket = Array.from(io.sockets.sockets.values())
        .find((s: AuthenticatedSocket) => s.user?.id === targetUserId);
      
      if (targetSocket) {
        targetSocket.emit('webrtc-signal', {
          signal,
          type,
          fromUserId: socket.user?.id
        });
      }
    });

    socket.on('start-video-call', (sessionId: string) => {
      const session = sessions.find(s => s.id === sessionId);
      if (!session) {
        socket.emit('error', 'Session not found');
        return;
      }

      if (session.mentorId !== socket.user?.id && session.studentId !== socket.user?.id) {
        socket.emit('error', 'Access denied');
        return;
      }

      const targetUserId = session.mentorId === socket.user?.id ? session.studentId : session.mentorId;
      
      socket.to(sessionId).emit('video-call-request', {
        fromUserId: socket.user?.id,
        fromUserName: socket.user?.name
      });
    });

    socket.on('end-video-call', (sessionId: string) => {
      socket.to(sessionId).emit('video-call-ended');
    });

    socket.on('disconnect', () => {
      console.log(`User ${socket.user?.email} disconnected`);
      
      sessions.forEach(session => {
        if (session.mentorId === socket.user?.id || session.studentId === socket.user?.id) {
          socket.to(session.id).emit('user-left', {
            userId: socket.user?.id
          });
        }
      });
    });
  });
};
