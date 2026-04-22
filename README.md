# Chatify 💬

A full-stack real-time chat application built with the MERN stack + Socket.IO.

## Tech Stack

**Frontend:** React + Vite, Tailwind CSS, Zustand, Socket.IO Client, React Router v6  
**Backend:** Node.js, Express, MongoDB + Mongoose, Socket.IO, JWT, bcryptjs

## Features

- 🔐 JWT Authentication (Register / Login / Logout)
- 💬 Real-time one-to-one messaging via Socket.IO
- 🟢 Online/offline user status
- ✍️ Typing indicators
- 🌙 Dark / Light mode toggle
- 📱 Fully responsive (mobile + desktop)
- 🔔 Toast notifications
- ⏱️ Message timestamps
- 🎨 Avatar initials with unique colors

## Folder Structure

```
chatify/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Avatar, Sidebar, ChatWindow, MessageBubble, etc.
│   │   ├── pages/           # Register, Login, Chat
│   │   ├── store/           # Zustand stores (auth, chat, theme)
│   │   ├── hooks/           # useSocket
│   │   ├── lib/             # axios instance, socket.io client
│   │   └── App.jsx
│   ├── .env
│   └── vite.config.js
│
└── server/                  # Express backend
    ├── config/db.js
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── server.js
    └── .env
```

## Setup Instructions

### 1. MongoDB Setup
- Create a free cluster at [MongoDB Atlas](https://cloud.mongodb.com)
- Get your connection string and update `server/.env`

### 2. Server Setup
```bash
cd server
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run dev        # runs on http://localhost:5000
```

### 3. Client Setup
```bash
cd client
npm install
npm run dev        # runs on http://localhost:5173
```

## Environment Variables

### server/.env
```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/chatify
JWT_SECRET=your_super_secret_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### client/.env
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## API Routes

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | /api/auth/register | Register user | No |
| POST | /api/auth/login | Login user | No |
| GET | /api/messages/users | Get all users | Yes |
| GET | /api/messages/:userId | Get conversation | Yes |
| POST | /api/messages | Send message | Yes |

## Deployment

### Frontend → Vercel
1. Push `client/` to GitHub
2. Import to [Vercel](https://vercel.com)
3. Set env vars: `VITE_API_URL`, `VITE_SOCKET_URL`

### Backend → Render
1. Push `server/` to GitHub
2. Create Web Service on [Render](https://render.com)
3. Set env vars from `server/.env`
4. Start command: `node server.js`
