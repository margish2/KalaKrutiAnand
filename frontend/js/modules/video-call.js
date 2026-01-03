/* eslint-disable */
/**
 * WebRTC Video Consultation Module
 * Handles peer-to-peer video calls using WebRTC and Socket.io signaling
 */

import { io } from 'https://cdn.socket.io/4.5.4/socket.io.esm.min.js';

const VideoCall = {
  // Configuration
  socket: null,
  peerConnection: null,
  localStream: null,
  remoteStream: null,
  roomId: null,
  userId: null,
  userName: null,
  role: null, // 'customer' or 'staff'
  
  // ICE servers (STUN/TURN)
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
  
  // Connected peers
  peers: new Map(),
  
  /**
   * Initialize video call
   * @param {Object} config - Configuration object
   */
  async init(config) {
    const { roomId, userId, userName, role, socketUrl } = config;
    
    this.roomId = roomId;
    this.userId = userId;
    this.userName = userName;
    this.role = role;
    
    // Connect to signaling server
    this.socket = io(socketUrl || 'http://localhost:3001', {
      transports: ['websocket', 'polling'],
    });
    
    this.setupSocketListeners();
    
    // Get local media
    await this.getLocalMedia();
    
    // Join room
    this.socket.emit('join-room', {
      roomId,
      userId,
      userName,
      role,
    });
  },
  
  // Get local media (camera and microphone)
  async getLocalMedia() {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      
      // Display local video
      const localVideo = document.getElementById('local-video');
      if (localVideo) {
        localVideo.srcObject = this.localStream;
      }
      
      console.log('📹 Local media stream acquired');
    } catch (error) {
      console.error('Error accessing media devices:', error);
      throw error;
    }
  },
  
  // Setup Socket.io event listeners
  setupSocketListeners() {
    // Room joined successfully
    this.socket.on('room-joined', ({ roomId, participants }) => {
      console.log(`✅ Joined room ${roomId}, ${participants.length} participants present`);
      
      // Create peer connections for each participant
      participants.forEach((participant) => {
        this.createPeerConnection(participant.socketId, true);
      });
    });
    
    // New user joined
    this.socket.on('user-joined', ({ socketId, userId, userName, role }) => {
      console.log(`👤 User joined: ${userName} (${role})`);
      this.createPeerConnection(socketId, false);
    });
    
    // User left
    this.socket.on('user-left', ({ socketId }) => {
      console.log(`👋 User left: ${socketId}`);
      this.closePeerConnection(socketId);
    });
    
    // WebRTC offer received
    this.socket.on('offer', async ({ offer, socketId }) => {
      console.log(`📥 Received offer from ${socketId}`);
      await this.handleOffer(offer, socketId);
    });
    
    // WebRTC answer received
    this.socket.on('answer', async ({ answer, socketId }) => {
      console.log(`📥 Received answer from ${socketId}`);
      await this.handleAnswer(answer, socketId);
    });
    
    // ICE candidate received
    this.socket.on('ice-candidate', async ({ candidate, socketId }) => {
      console.log(`🧊 Received ICE candidate from ${socketId}`);
      await this.handleIceCandidate(candidate, socketId);
    });
    
    // Peer media changed
    this.socket.on('peer-media-changed', ({ socketId, mediaType, enabled }) => {
      console.log(`🎤 Peer ${socketId} ${enabled ? 'enabled' : 'disabled'} ${mediaType}`);
      // Update UI to show muted state
      const event = new CustomEvent('peer-media-changed', {
        detail: { socketId, mediaType, enabled },
      });
      document.dispatchEvent(event);
    });
    
    // Chat message
    this.socket.on('chat-message', ({ socketId, userName, message, timestamp }) => {
      const event = new CustomEvent('chat-message', {
        detail: { socketId, userName, message, timestamp },
      });
      document.dispatchEvent(event);
    });
  },
  
  /**
   * Create peer connection
   * @param {string} socketId - Remote peer socket ID
   * @param {boolean} createOffer - Whether to create offer
   */
  async createPeerConnection(socketId, createOffer) {
    const peerConnection = new RTCPeerConnection({
      iceServers: this.iceServers,
    });
    
    this.peers.set(socketId, peerConnection);
    
    // Add local stream tracks
    this.localStream.getTracks().forEach((track) => {
      peerConnection.addTrack(track, this.localStream);
    });
    
    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        this.socket.emit('ice-candidate', {
          roomId: this.roomId,
          targetSocketId: socketId,
          candidate: event.candidate,
        });
      }
    });
    
    // Handle remote stream
    peerConnection.ontrack = (event) => {
      console.log('📺 Received remote track');
      const stream = event.streams[0];
      this.displayRemoteVideo(stream, socketId);
    });
    
    // Handle connection state
    peerConnection.onconnectionstatechange = () => {
      console.log(`Connection state: ${peerConnection.connectionState}`);
      if (peerConnection.connectionState === 'failed') {
        this.closePeerConnection(socketId);
      }
    };
    
    // Create offer if initiating
    if (createOffer) {
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      
      this.socket.emit('offer', {
        roomId: this.roomId,
        targetSocketId: socketId,
        offer,
      });
    }
  },
  
  // Handle WebRTC offer
  async handleOffer(offer, socketId) {
    let peerConnection = this.peers.get(socketId);
    
    if (!peerConnection) {
      await this.createPeerConnection(socketId, false);
      peerConnection = this.peers.get(socketId);
    }
    
    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    
    this.socket.emit('answer', {
      roomId: this.roomId,
      targetSocketId: socketId,
      answer,
    });
  },
  
  // Handle WebRTC answer
  async handleAnswer(answer, socketId) {
    const peerConnection = this.peers.get(socketId);
    if (peerConnection) {
      await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
    }
  },
  
  // Handle ICE candidate
  async handleIceCandidate(candidate, socketId) {
    const peerConnection = this.peers.get(socketId);
    if (peerConnection) {
      await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    }
  },
  
  // Display remote video
  displayRemoteVideo(stream, socketId) {
    const remoteVideosContainer = document.getElementById('remote-videos');
    
    // Check if video element already exists
    let videoElement = document.getElementById(`remote-video-${socketId}`);
    
    if (!videoElement) {
      const videoWrapper = document.createElement('div');
      videoWrapper.className = 'remote-video-wrapper';
      videoWrapper.id = `remote-wrapper-${socketId}`;
      
      videoElement = document.createElement('video');
      videoElement.id = `remote-video-${socketId}`;
      videoElement.autoplay = true;
      videoElement.playsinline = true;
      
      videoWrapper.appendChild(videoElement);
      remoteVideosContainer.appendChild(videoWrapper);
    }
    
    videoElement.srcObject = stream;
  },
  
  // Close peer connection
  closePeerConnection(socketId) {
    const peerConnection = this.peers.get(socketId);
    if (peerConnection) {
      peerConnection.close();
      this.peers.delete(socketId);
    }
    
    // Remove video element
    const videoWrapper = document.getElementById(`remote-wrapper-${socketId}`);
    if (videoWrapper) {
      videoWrapper.remove();
    }
  },
  
  // Toggle audio
  toggleAudio() {
    const audioTrack = this.localStream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      
      this.socket.emit('toggle-media', {
        roomId: this.roomId,
        mediaType: 'audio',
        enabled: audioTrack.enabled,
      });
      
      return audioTrack.enabled;
    }
    return false;
  },
  
  // Toggle video
  toggleVideo() {
    const videoTrack = this.localStream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      
      this.socket.emit('toggle-media', {
        roomId: this.roomId,
        mediaType: 'video',
        enabled: videoTrack.enabled,
      });
      
      return videoTrack.enabled;
    }
    return false;
  },
  
  // Send chat message
  sendMessage(message) {
    this.socket.emit('chat-message', {
      roomId: this.roomId,
      message,
    });
  },
  
  // Leave call
  leaveCall() {
    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
    }
    
    // Close all peer connections
    this.peers.forEach((peerConnection, socketId) => {
      peerConnection.close();
    });
    this.peers.clear();
    
    // Leave room
    this.socket.emit('leave-room', { roomId: this.roomId });
    
    // Disconnect socket
    if (this.socket) {
      this.socket.disconnect();
    }
    
    console.log('👋 Left video call');
  },
};

export default VideoCall;
