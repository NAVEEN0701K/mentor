export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'mentor' | 'student';
  createdAt: Date;
}

export interface Session {
  id: string;
  mentorId: string;
  studentId?: string;
  title: string;
  isActive: boolean;
  createdAt: Date;
  endedAt?: Date;
}

export interface Message {
  id: string;
  sessionId: string;
  userId: string;
  content: string;
  timestamp: Date;
}

export interface CodeSnapshot {
  id: string;
  sessionId: string;
  code: string;
  language: string;
  timestamp: Date;
  userId: string;
}
