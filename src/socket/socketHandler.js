import * as meetingService from '../services/meetingService.js';
import { writeLog } from '../utils/logger.js';

const rooms = new Map();

export const initializeSocket = (io) => {
  // Remove authentication middleware
  
  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.id}`);
    writeLog(`[CONNECT] User connected: ${socket.id}`);

    socket.on('join-room', async ({ roomCode, userName, password }) => {
      try {
        writeLog(`[JOIN-ROOM] User ${userName} (${socket.id}) attempting to join room ${roomCode}`);
        
        // Check if meeting exists
        let meeting = await meetingService.getMeetingByRoomCode(roomCode);
        
        // If meeting doesn't exist, create it (first person creates the room)
        if (!meeting) {
          meeting = await meetingService.createMeeting(roomCode, userName, password);
          console.log(`✨ New meeting created: ${roomCode} by ${userName}`);
          writeLog(`[CREATE-MEETING] New meeting created: ${roomCode} by ${userName}`);
        } else {
          // Verify password if room has password
          if (meeting.room_password && meeting.room_password !== '') {
            if (!password || password !== meeting.room_password) {
              writeLog(`[JOIN-ROOM] Password verification failed for ${userName} in room ${roomCode}`);
              socket.emit('error', { message: 'Invalid room password' });
              return;
            }
          }
        }
        
        // Add participant to database
        await meetingService.addParticipant(meeting.id, userName, socket.id);
        
        socket.join(roomCode);
        socket.roomCode = roomCode;
        socket.userName = userName;
        socket.meetingId = meeting.id;

        if (!rooms.has(roomCode)) {
          rooms.set(roomCode, new Map());
        }
        
        rooms.get(roomCode).set(socket.id, {
          userName: userName,
          socketId: socket.id
        });

        // Get participants from in-memory rooms Map (real-time, not from database)
        const roomParticipants = rooms.get(roomCode);
        const participants = Array.from(roomParticipants.values());
        
        console.log(`Real-time participants in room ${roomCode}:`, participants);
        
        // Notify others (not including the new user) with full participant info
        console.log(`📢 Broadcasting user-joined to room ${roomCode} (except ${socket.id})`);
        socket.to(roomCode).emit('user-joined', {
          userName: userName,
          socketId: socket.id,
          participants: participants
        });

        // Send current participants to the new user
        console.log(`📨 Sending room-joined to ${socket.id}`);
        socket.emit('room-joined', {
          roomCode,
          participants: participants,
          socketId: socket.id,
          meeting: {
            id: meeting.id,
            hostName: meeting.host_name,
            hasPassword: !!meeting.room_password
          }
        });

        // Update participant list for everyone
        console.log(`📋 Broadcasting participants-update to entire room ${roomCode}`);
        io.to(roomCode).emit('participants-update', participants);

        console.log(`User ${userName} (${socket.id}) joined room ${roomCode}`);
        console.log(`Total active participants in ${roomCode}: ${participants.length}`);
        writeLog(`[JOIN-SUCCESS] ${userName} (${socket.id}) joined room ${roomCode}. Total participants: ${participants.length}`);
      } catch (error) {
        console.error('Error joining room:', error);
        writeLog(`[JOIN-ERROR] Error joining room ${roomCode}: ${error.message}`);
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('webrtc-offer', ({ to, offer }) => {
      console.log(`📡 WebRTC offer from ${socket.id} to ${to}`);
      writeLog(`[WEBRTC-OFFER] From ${socket.id} to ${to}`);
      io.to(to).emit('webrtc-offer', {
        from: socket.id,
        fromName: socket.userName,
        offer
      });
    });

    socket.on('webrtc-answer', ({ to, answer }) => {
      console.log(`📡 WebRTC answer from ${socket.id} to ${to}`);
      writeLog(`[WEBRTC-ANSWER] From ${socket.id} to ${to}`);
      io.to(to).emit('webrtc-answer', {
        from: socket.id,
        answer
      });
    });

    socket.on('webrtc-ice-candidate', ({ to, candidate }) => {
      console.log(`🧊 ICE candidate from ${socket.id} to ${to}`);
      // Don't log every ICE candidate (too verbose)
      io.to(to).emit('webrtc-ice-candidate', {
        from: socket.id,
        candidate
      });
    });

    socket.on('media-state-changed', ({ roomCode, isAudioEnabled, isVideoEnabled }) => {
      console.log(`🎤📹 Media state changed for ${socket.id}: audio=${isAudioEnabled}, video=${isVideoEnabled}`);
      socket.to(roomCode).emit('user-media-state-changed', {
        socketId: socket.id,
        isAudioEnabled,
        isVideoEnabled
      });
    });

    socket.on('leave-room', async () => {
      await handleUserLeave(socket, io);
    });

    socket.on('chat-message', ({ roomCode, userName, message, timestamp }) => {
      io.to(roomCode).emit('chat-message', { userName, message, timestamp });
    });

    socket.on('screen-share-started', ({ roomCode, socketId }) => {
      console.log(`User ${socketId} started screen sharing in room ${roomCode}`);
      socket.to(roomCode).emit('screen-share-started', { socketId });
    });

    socket.on('screen-share-stopped', ({ roomCode, socketId }) => {
      console.log(`User ${socketId} stopped screen sharing in room ${roomCode}`);
      socket.to(roomCode).emit('screen-share-stopped', { socketId });
    });

    socket.on('end-meeting', async ({ roomCode }) => {
      try {
        // End meeting in database
        await meetingService.endMeeting(roomCode);
        
        io.to(roomCode).emit('meeting-ended', {
          message: 'Meeting has been ended by host'
        });

        const socketsInRoom = await io.in(roomCode).fetchSockets();
        for (const s of socketsInRoom) {
          // Update participant leave time
          if (s.id) {
            await meetingService.updateParticipantLeave(s.id);
          }
          s.leave(roomCode);
        }

        rooms.delete(roomCode);
        
        console.log(`Meeting ${roomCode} ended and saved to database`);
      } catch (error) {
        console.error('Error ending meeting:', error);
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('disconnect', async () => {
      console.log(`❌ User disconnected: ${socket.id}`);
      writeLog(`[DISCONNECT] User disconnected: ${socket.id}`);
      await handleUserLeave(socket, io);
    });
  });
};

const handleUserLeave = async (socket, io) => {
  try {
    // Update participant leave time in database
    if (socket.id) {
      await meetingService.updateParticipantLeave(socket.id);
    }
    
    if (socket.roomCode) {
      writeLog(`[LEAVE-ROOM] User ${socket.id} leaving room ${socket.roomCode}`);
      
      // Emit user-left event FIRST before updating participants
      console.log(`Emitting user-left for ${socket.id} in room ${socket.roomCode}`);
      io.to(socket.roomCode).emit('user-left', {
        socketId: socket.id
      });
      
      const roomParticipants = rooms.get(socket.roomCode);
      if (roomParticipants) {
        console.log(`Removing ${socket.id} from room ${socket.roomCode}`);
        roomParticipants.delete(socket.id);
        
        if (roomParticipants.size === 0) {
          console.log(`Room ${socket.roomCode} is now empty, ending meeting...`);
          writeLog(`[END-MEETING] Room ${socket.roomCode} ended (last participant left)`);
          // End meeting in database when last person leaves
          await meetingService.endMeeting(socket.roomCode);
          rooms.delete(socket.roomCode);
        } else {
          const participants = Array.from(roomParticipants.values());
          console.log(`Updated participants in ${socket.roomCode}:`, participants);
          writeLog(`[PARTICIPANTS-UPDATE] Room ${socket.roomCode} now has ${participants.length} participants`);
          io.to(socket.roomCode).emit('participants-update', participants);
        }
      }

      socket.leave(socket.roomCode);
      console.log(`User ${socket.id} left room ${socket.roomCode}`);
    }
  } catch (error) {
    console.error('Error handling user leave:', error);
    writeLog(`[LEAVE-ERROR] Error handling user leave: ${error.message}`);
  }
};
