# Real-Time Chat Application

A full-stack real-time chat application built with React, Node.js, Express, PostgreSQL, and Socket.io.

## Features

### ✅ V1 Functionality
- **Authentication**
  - User registration with email validation
  - Login with JWT tokens
  - Secure logout
  - Password hashing with bcrypt

- **Profile Management**
  - First name, last name (required)
  - Unique username (required)
  - Bio with 160 character limit (optional)
  - Profile editing and updates

- **Real-Time Chat**
  - Text-based messaging in real-time
  - Message timestamps
  - Optimistic UI updates
  - Auto-scroll to new messages
  - Enter key to send messages
  - Empty message validation

- **Security**
  - Protected routes for authenticated users
  - JWT token authentication
  - Password hashing
  - Input validation

## Technology Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- Socket.io Client for real-time communication
- Axios for API requests

### Backend
- Node.js with Express
- PostgreSQL database
- Socket.io for WebSocket communication
- JWT for authentication
- Bcrypt for password hashing
- Express Validator for input validation

## Project Structure

```
chatAPP/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── Auth/       # Authentication forms
│   │   │   ├── Chat/       # Chat components
│   │   │   └── Profile/    # Profile components
│   │   ├── contexts/       # React contexts (Auth)
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page components
│   │   └── services/       # API and socket services
│   ├── public/
│   └── package.json
│
├── backend/                 # Node.js backend server
│   ├── routes/             # API routes
│   │   ├── auth.js        # Authentication endpoints
│   │   ├── users.js       # User management
│   │   └── messages.js    # Message handling
│   ├── middleware/         # Express middleware
│   │   └── authMiddleware.js
│   ├── database/          # Database schema
│   │   └── schema.sql
│   └── package.json
│
└── README.md              # This file
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

### 1. Database Setup
```bash
# Create PostgreSQL database
createdb chat_app

# Connect to the database and run schema
psql -d chat_app -f backend/database/schema.sql
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env file with your configuration
# PORT=5000
# FRONTEND_URL=http://localhost:3000
# DATABASE_URL=postgresql://username:password@localhost:5432/chat_app
# JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
# JWT_EXPIRES_IN=7d

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Start development server
npm start
```

### 4. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)
- `GET /api/users` - Get all users (protected)
- `GET /api/users/:id` - Get user by ID (protected)

### Messages
- `GET /api/messages/room/:roomId` - Get messages for room (protected)
- `GET /api/messages/rooms` - Get user's chat rooms (protected)
- `POST /api/messages/room/direct/:otherUserId` - Create direct message room (protected)
- `POST /api/messages` - Send message (protected)

## Socket.io Events

### Client to Server
- `joinRoom` - Join a chat room
- `sendMessage` - Send a message to a room

### Server to Client
- `receiveMessage` - Receive a new message
- `userJoined` - User joined a room
- `userLeft` - User left a room

## Testing

### Manual Testing
1. Register a new user
2. Login with credentials
3. Update profile information
4. Start a chat with another user
5. Send and receive real-time messages
6. Logout and verify protected routes

### Demo Credentials
- Email: test@example.com
- Password: password123

## Security Features

- JWT tokens stored in localStorage
- Password hashing with bcrypt
- Input validation on all endpoints
- Protected routes for authenticated users only
- CORS configuration for frontend access
- Environment variables for sensitive data

## Future Enhancements

### V2 Features (Planned)
- File sharing (images, documents)
- Group chats with multiple users
- Message reactions (emojis)
- Typing indicators
- Online/offline status
- Message search
- Chat history export
- Dark mode

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify PostgreSQL is running
   - Check DATABASE_URL in .env file
   - Ensure database 'chat_app' exists

2. **Socket.io Connection Issues**
   - Check CORS configuration
   - Verify frontend URL in backend .env
   - Ensure both servers are running

3. **Authentication Errors**
   - Clear browser localStorage
   - Check JWT token expiration
   - Verify password hashing

### Logs
- Backend logs: Check terminal running npm run dev
- Frontend logs: Browser developer console
- Database logs: PostgreSQL logs

## License

This project is for educational purposes.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review error logs
3. Verify configuration files