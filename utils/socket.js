import { io } from 'socket.io-client';

// Create socket connection
const socket = io('https://trippy-backend-qequ.onrender.com', {
  transports: ['websocket'],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

// Socket event handlers
socket.on('connect', () => {
  console.log('✅ Connected to WebSocket server');
});

socket.on('connect_error', (error) => {
  console.error('❌ WebSocket connection error:', error);
});

socket.on('disconnect', (reason) => {
  console.log('❌ Disconnected from WebSocket server:', reason);
});

socket.on('leadCreated', (lead) => {
  console.log('📥 New lead received:', lead);
  // Handle new lead data here
});

export default socket; 