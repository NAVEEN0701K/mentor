import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Session, Message, CodeSnapshot } from '../models/User';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

const sessions: Session[] = [];
const messages: Message[] = [];
const codeSnapshots: CodeSnapshot[] = [];

router.post('/create', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { title } = req.body;
    const user = req.user!;

    if (user.role !== 'mentor') {
      return res.status(403).json({ error: 'Only mentors can create sessions' });
    }

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const session: Session = {
      id: uuidv4(),
      mentorId: user.id,
      title,
      isActive: true,
      createdAt: new Date()
    };

    sessions.push(session);

    res.status(201).json({
      message: 'Session created successfully',
      session: {
        id: session.id,
        title: session.title,
        mentorId: session.mentorId,
        isActive: session.isActive,
        createdAt: session.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:sessionId/join', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { sessionId } = req.params;
    const user = req.user!;

    if (user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can join sessions' });
    }

    const session = sessions.find(s => s.id === sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (!session.isActive) {
      return res.status(400).json({ error: 'Session is not active' });
    }

    if (session.studentId && session.studentId !== user.id) {
      return res.status(400).json({ error: 'Session already has a student' });
    }

    if (!session.studentId) {
      session.studentId = user.id;
    }

    res.json({
      message: 'Joined session successfully',
      session: {
        id: session.id,
        title: session.title,
        mentorId: session.mentorId,
        studentId: session.studentId,
        isActive: session.isActive,
        createdAt: session.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:sessionId/end', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { sessionId } = req.params;
    const user = req.user!;

    const session = sessions.find(s => s.id === sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (session.mentorId !== user.id) {
      return res.status(403).json({ error: 'Only the mentor can end the session' });
    }

    session.isActive = false;
    session.endedAt = new Date();

    res.json({
      message: 'Session ended successfully',
      session
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:sessionId/messages', authenticateToken, (req: AuthRequest, res) => {
  try {
    const { sessionId } = req.params;
    const user = req.user!;

    const session = sessions.find(s => s.id === sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (session.mentorId !== user.id && session.studentId !== user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const sessionMessages = messages.filter(m => m.sessionId === sessionId);
    res.json({ messages: sessionMessages });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/active', authenticateToken, (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    const userSessions = sessions.filter(s => 
      s.isActive && (s.mentorId === user.id || s.studentId === user.id)
    );

    res.json({ sessions: userSessions });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export { router as sessionRoutes, sessions, messages, codeSnapshots };
