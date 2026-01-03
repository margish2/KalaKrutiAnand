/**
 * WebRTC Signaling Server
 * Handles peer connection establishment, SDP exchange, and ICE candidates
 */

const { Server } = require('socket.io');

// Active rooms and connections
const rooms = new Map();
const connections = new Map();

/**
 * Initialize Socket.io signaling server
 * @param {Object} httpServer - HTTP server instance
 * @returns {Object} Socket.io server instance
 */
function initSignalingServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:8080',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Store connection info
    connections.set(socket.id, {
      socketId: socket.id,
      userId: null,
      roomId: null,
      role: null, // 'customer' or 'staff'
      connectedAt: new Date(),
    });

    // Join a consultation room
    socket.on('join-room', ({ roomId, userId, role, userName }) => {
      console.log(`👤 ${userName} (${role}) joining room: ${roomId}`);

      // Update connection info
      const conn = connections.get(socket.id);
      if (conn) {
        conn.userId = userId;
        conn.roomId = roomId;
        conn.role = role;
        conn.userName = userName;
      }

      // Join socket.io room
      socket.join(roomId);

      // Initialize room if it doesn't exist
      if (!rooms.has(roomId)) {
        rooms.set(roomId, {
          roomId,
          participants: [],
          createdAt: new Date(),
        });
      }

      // Add participant to room
      const room = rooms.get(roomId);
      const existingParticipant = room.participants.find((p) => p.socketId === socket.id);
      
      if (!existingParticipant) {
        room.participants.push({
          socketId: socket.id,
          userId,
          role,
          userName,
          joinedAt: new Date(),
        });
      }

      // Notify other participants
      socket.to(roomId).emit('user-joined', {
        socketId: socket.id,
        userId,
        role,
        userName,
      });

      // Send current participants to the new user
      const otherParticipants = room.participants
        .filter((p) => p.socketId !== socket.id)
        .map((p) => ({
          socketId: p.socketId,
          userId: p.userId,
          role: p.role,
          userName: p.userName,
        }));

      socket.emit('room-joined', {
        roomId,
        participants: otherParticipants,
      });

      console.log(`✅ Room ${roomId} now has ${room.participants.length} participants`);
    });

    // WebRTC Offer
    socket.on('offer', ({ roomId, targetSocketId, offer }) => {
      console.log(`📤 Sending offer from ${socket.id} to ${targetSocketId}`);
      
      socket.to(targetSocketId).emit('offer', {
        offer,
        socketId: socket.id,
      });
    });

    // WebRTC Answer
    socket.on('answer', ({ roomId, targetSocketId, answer }) => {
      console.log(`📥 Sending answer from ${socket.id} to ${targetSocketId}`);
      
      socket.to(targetSocketId).emit('answer', {
        answer,
        socketId: socket.id,
      });
    });

    // ICE Candidate
    socket.on('ice-candidate', ({ roomId, targetSocketId, candidate }) => {
      console.log(`🧊 Sending ICE candidate from ${socket.id} to ${targetSocketId}`);
      
      socket.to(targetSocketId).emit('ice-candidate', {
        candidate,
        socketId: socket.id,
      });
    });

    // Leave room
    socket.on('leave-room', ({ roomId }) => {
      handleLeaveRoom(socket, roomId);
    });

    // Toggle audio/video
    socket.on('toggle-media', ({ roomId, mediaType, enabled }) => {
      console.log(`🎤 ${socket.id} ${enabled ? 'enabled' : 'disabled'} ${mediaType}`);
      
      socket.to(roomId).emit('peer-media-changed', {
        socketId: socket.id,
        mediaType,
        enabled,
      });
    });

    // Chat message
    socket.on('chat-message', ({ roomId, message }) => {
      const conn = connections.get(socket.id);
      
      socket.to(roomId).emit('chat-message', {
        socketId: socket.id,
        userName: conn?.userName || 'Unknown',
        message,
        timestamp: new Date().toISOString(),
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
      
      const conn = connections.get(socket.id);
      if (conn && conn.roomId) {
        handleLeaveRoom(socket, conn.roomId);
      }
      
      connections.delete(socket.id);
    });
  });

  // Handle user leaving a room
  function handleLeaveRoom(socket, roomId) {
    console.log(`👋 ${socket.id} leaving room: ${roomId}`);
    
    const room = rooms.get(roomId);
    if (room) {
      // Remove participant
      room.participants = room.participants.filter((p) => p.socketId !== socket.id);
      
      // Notify others
      socket.to(roomId).emit('user-left', {
        socketId: socket.id,
      });
      
      // Remove room if empty
      if (room.participants.length === 0) {
        rooms.delete(roomId);
        console.log(`🗑️ Room ${roomId} deleted (empty)`);
      } else {
        console.log(`📊 Room ${roomId} now has ${room.participants.length} participants`);
      }
    }
    
    socket.leave(roomId);
  }

  // Cleanup interval - remove stale rooms
  setInterval(() => {
    const now = Date.now();
    const STALE_THRESHOLD = 2 * 60 * 60 * 1000; // 2 hours
    
    for (const [roomId, room] of rooms.entries()) {
      const age = now - room.createdAt.getTime();
      if (age > STALE_THRESHOLD && room.participants.length === 0) {
        rooms.delete(roomId);
        console.log(`🧹 Cleaned up stale room: ${roomId}`);
      }
    }
  }, 30 * 60 * 1000); // Every 30 minutes

  console.log('✅ WebRTC Signaling Server initialized');
  
  return io;
}

module.exports = { initSignalingServer };
