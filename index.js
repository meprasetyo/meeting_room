import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './src/routes/authRoutes.js';
import meetingRoutes from './src/routes/meetingRoutes.js';
import { initializeSocket } from './src/socket/socketHandler.js';
import { errorHandler, notFound } from './src/middleware/errorHandler.js';
import { rateLimiter } from './src/middleware/rateLimiter.js';
import { writeLog } from './src/utils/logger.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: [
      process.env.CLIENT_URL || 'http://localhost:5173',
      'http://localhost:8081', // Expo web
      'http://localhost:19006', // Expo web alternative
    ],
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// CORS untuk Express - allow semua origin untuk development
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json());
app.use(rateLimiter(100, 60000));

app.use('/api/auth', authRoutes);
app.use('/api', meetingRoutes);

app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

app.use(notFound);
app.use(errorHandler);

initializeSocket(io);

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`[SUCCESS] Server running on port ${PORT}`);
  console.log(`[INFO] Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`[INFO] Client URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
  
  writeLog(`[SERVER-START] Server running on port ${PORT}`);
  writeLog(`[SERVER-START] Environment: ${process.env.NODE_ENV || 'development'}`);
  writeLog(`[SERVER-START] Client URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
});
