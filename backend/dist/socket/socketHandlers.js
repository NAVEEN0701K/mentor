"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocketHandlers = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const sessions_1 = require("../routes/sessions");
const setupSocketHandlers = (io) => {
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication token required'));
        }
        try {
            const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'fallback-secret');
            socket.user = decoded;
            next();
        }
        catch (err) {
            next(new Error('Invalid token'));
        }
    });
    io.on('connection', (socket) => {
        console.log(`User ${socket.user?.email} connected`);
        socket.on('join-session', (sessionId) => {
            const session = sessions_1.sessions.find(s => s.id === sessionId);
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
        socket.on('send-message', (data) => {
            const { sessionId, content } = data;
            const session = sessions_1.sessions.find(s => s.id === sessionId);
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
                userId: socket.user?.id,
                content,
                timestamp: new Date(),
                userName: socket.user?.name
            };
            sessions_1.messages.push(message);
            io.to(sessionId).emit('new-message', message);
        });
        socket.on('code-change', (data) => {
            const { sessionId, code, language } = data;
            const session = sessions_1.sessions.find(s => s.id === sessionId);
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
                userId: socket.user?.id
            };
            sessions_1.codeSnapshots.push(snapshot);
            socket.to(sessionId).emit('code-update', {
                code,
                language,
                userId: socket.user?.id
            });
        });
        socket.on('cursor-position', (data) => {
            const { sessionId, position } = data;
            const session = sessions_1.sessions.find(s => s.id === sessionId);
            if (!session)
                return;
            if (session.mentorId !== socket.user?.id && session.studentId !== socket.user?.id)
                return;
            socket.to(sessionId).emit('cursor-update', {
                position,
                userId: socket.user?.id
            });
        });
        socket.on('webrtc-signal', (data) => {
            const { targetUserId, signal, type } = data;
            const targetSocket = Array.from(io.sockets.sockets.values())
                .find((s) => s.user?.id === targetUserId);
            if (targetSocket) {
                targetSocket.emit('webrtc-signal', {
                    signal,
                    type,
                    fromUserId: socket.user?.id
                });
            }
        });
        socket.on('start-video-call', (sessionId) => {
            const session = sessions_1.sessions.find(s => s.id === sessionId);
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
        socket.on('end-video-call', (sessionId) => {
            socket.to(sessionId).emit('video-call-ended');
        });
        socket.on('disconnect', () => {
            console.log(`User ${socket.user?.email} disconnected`);
            sessions_1.sessions.forEach(session => {
                if (session.mentorId === socket.user?.id || session.studentId === socket.user?.id) {
                    socket.to(session.id).emit('user-left', {
                        userId: socket.user?.id
                    });
                }
            });
        });
    });
};
exports.setupSocketHandlers = setupSocketHandlers;
