# 1-on-1 Mentorship Platform

A real-time web-based mentorship platform where mentors and students can collaborate through video calls, chat, and a shared code editor.

## 🚀 Features

- **Authentication**: User registration and login with Mentor/Student roles
- **Session Management**: Create and join mentoring sessions
- **Real-time Code Editor**: Collaborative code editing using Monaco Editor (VS Code editor)
- **Live Chat**: Real-time messaging during sessions
- **Video Calling**: WebRTC-based 1-on-1 video calls
- **Responsive Design**: Modern UI built with Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework with TypeScript
- **Tailwind CSS** - Utility-first CSS framework
- **Monaco Editor** - VS Code editor integration
- **Socket.io Client** - Real-time communication
- **WebRTC** - Video calling functionality

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - Real-time bidirectional communication
- **TypeScript** - Type-safe development
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

## 📁 Project Structure

```
mentor-platform/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx              # Login/Register page
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx         # Dashboard page
│   │   │   └── room/
│   │   │       └── [roomId]/
│   │   │           └── page.tsx     # Session room page
│   │   ├── components/
│   │   │   ├── CodeEditor.tsx       # Monaco Editor component
│   │   │   ├── ChatBox.tsx          # Chat component
│   │   │   └── VideoCall.tsx        # WebRTC video component
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx      # Authentication context
│   │   ├── lib/
│   │   │   └── socket.ts            # Socket.io client
│   │   └── config/
│   │       └── env.ts               # Environment configuration
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── server.ts                # Main server file
│   │   ├── routes/
│   │   │   ├── auth.ts              # Authentication routes
│   │   │   └── sessions.ts          # Session management routes
│   │   ├── socket/
│   │   │   └── socketHandlers.ts     # Socket.io event handlers
│   │   ├── middleware/
│   │   │   └── auth.ts              # Authentication middleware
│   │   └── models/
│   │       └── User.ts              # TypeScript interfaces
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mentor-platform
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on `http://localhost:5000`

2. **Start the frontend application**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`

3. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## 📖 Usage

### For Mentors
1. Register as a mentor
2. Create a new mentoring session from the dashboard
3. Share the session link with your student
4. Start collaborating with code editor, chat, and video

### For Students
1. Register as a student
2. Join a session using the link provided by your mentor
3. Participate in real-time coding and communication

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:
```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
FRONTEND_URL=http://localhost:3000
```

Create a `.env.local` file in the frontend directory:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

## 🎯 Key Features Explained

### Real-time Code Collaboration
- Uses Monaco Editor for a professional coding experience
- Real-time synchronization using Socket.io
- Support for multiple programming languages
- Last-write-wins conflict resolution

### Video Calling
- WebRTC-based peer-to-peer video calls
- STUN server configuration for NAT traversal
- Audio/video toggle controls
- Call management (start, accept, reject, end)

### Session Management
- Mentors can create and manage sessions
- Students can join sessions via unique links
- Session lifecycle management (active/ended states)
- Role-based access control

## 🚀 Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Backend (Railway/Render)
1. Connect your GitHub repository to Railway/Render
2. Set environment variables
3. Deploy automatically

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🎥 Demo Video

[Include link to demo video once created]

## 📞 Support

For any questions or issues, please open an issue on GitHub.
