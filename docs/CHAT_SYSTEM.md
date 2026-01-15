# Live Chat System - Implementation Documentation

## Overview

This document describes the live chat/in-app support system implemented for KalaKruti Anand. The system enables **real-time communication** between customers and support staff using **WebSocket technology** (Socket.IO).

## Architecture

### Real-Time Communication

The system uses Socket.IO for bidirectional, real-time communication:

- **Customer Widget**: Receives messages instantly from support staff
- **Admin Dashboard**: Gets notified of new conversations and messages in real-time
- **No Polling**: WebSocket connections eliminate the need for repeated API polling
- **Typing Indicators**: Shows when users are typing messages
- **Instant Updates**: Conversation assignments, closures, and status changes propagate immediately

## Architecture

### Backend Components

#### WebSocket Server (`backend/server.js`)

Socket.IO server configured with CORS support:

- Listens on same port as HTTP server (3001)
- Handles connection/disconnection events
- Manages conversation rooms for targeted message delivery
- Emits events: `new-conversation`, `new-message`, `conversation-assigned`, `conversation-closed`, `conversation-updated`
- Receives events: `join-conversation`, `send-message`, `typing`, `stop-typing`, `message-read`

#### Models

1. **ChatMessage** (`backend/models/ChatMessage.js`)
   - Represents individual chat messages
   - Properties: id, conversationId, senderId, senderName, senderType, message, timestamp, read, type, metadata
   - Message types: text, system, file
   - Sender types: customer, staff, system

2. **ChatConversation** (`backend/models/ChatConversation.js`)
   - Manages chat conversation lifecycle
   - Properties: id, customerId, customerName, customerEmail, assignedStaffId, status, priority, subject, tags
   - Status states: open, assigned, closed
   - Priority levels: low, normal, high, urgent
   - Includes methods for assignment, closing, reopening, and tracking metrics

#### API Routes (`backend/routes/chat.js`)

Registered at `/api/chat`:

**Conversations**

- `GET /conversations` - List all conversations (with filtering by status, assignedTo)
- `GET /conversations/:id` - Get specific conversation details
- `POST /conversations` - Start new conversation
- `PUT /conversations/:id/assign` - Assign conversation to staff member
- `PUT /conversations/:id/close` - Close conversation

**Messages**

- `GET /conversations/:id/messages` - Get messages for a conversation
- `POST /conversations/:id/messages` - Send a message

**Statistics**

- `GET /stats` - Get chat statistics (total, open, assigned, closed, etc.)

### Frontend Components

#### Customer Chat Widget (`frontend/js/modules/chat-widget.js`)

- Floating chat button in bottom-right corner
- Expandable chat window with message history
- **Real-time WebSocket connection to server**
- Features:
  - Start new conversations
  - Send and receive messages instantly via WebSocket
  - Typing indicators from support staff
  - Local storage for conversation persistence
  - Auto-scroll to latest messages
  - Message timestamps
  - Customer name and email collection
  - Notifications for new messages when window is closed

#### Admin Chat Dashboard (`frontend/js/modules/admin-chat.js`)

- Full chat management interface for support staff
- **Real-time WebSocket connection - no polling required**
- Features:
  - Conversation list with filtering (all, open, assigned, unassigned, closed)
  - Real-time statistics (open, unassigned, assigned counts)
  - Message viewing and reply interface
  - Conversation assignment to staff
  - Close/reopen conversations
  - **Instant notifications for new conversations and messages**
  - **Live typing indicators from customers**
  - **Automatic UI updates when conversations change**

#### Styling

- `frontend/css/chat-widget.css` - Customer widget styles
- `frontend/css/admin-chat.css` - Admin dashboard styles

## Installation & Setup

### 1. Backend Setup

The chat routes are automatically registered in `backend/server.js`:

```javascript
const chatRoutes = require('./routes/chat');
app.use('/api/chat', chatRoutes);
```

### 2. Frontend Setup

**Customer Widget (index.html)**
Add to `<head>`:

```html
<link rel="stylesheet" href="css/chat-widget.css" />
```

Add before `</body>`:

```html
<script src="https://cdn.socket.io/4.8.0/socket.io.min.js"></script>
<script type="module" src="js/app.js"></script>
<script src="js/modules/chat-widget.js"></script>
```

**Admin Dashboard (admin.html)**
Add to `<head>`:

```html
<link rel="stylesheet" href="css/admin-chat.css" />
```

Add before `</body>`:

```html
<script src="https://cdn.socket.io/4.8.0/socket.io.min.js"></script>
<script type="module" src="js/admin/admin.js"></script>
<script src="js/modules/admin-chat.js"></script>
```

Add to sidebar navigation:

```html
<a href="#chat" class="nav-item" data-section="chat"> 💬 Live Chat </a>
```

Add section to main content:

```html
<section id="section-chat" class="admin-section">
  <h1 class="section-title">💬 Live Chat Support</h1>
  <div id="admin-chat-container"></div>
</section>
```

## Usage

### Customer Flow

1. Customer clicks floating chat button
2. Enters name and email (if first time)
3. Types message and submits
4. New conversation created automatically
5. **WebSocket connection established**
6. **Messages appear instantly in real-time**
7. **Typing indicators show when staff is responding**
8. Conversation persists in localStorage

### Staff Flow

1. Navigate to "Live Chat" section in admin dashboard
2. **WebSocket connects - real-time updates enabled**
3. View list of conversations with status indicators
4. **New conversations appear instantly without refresh**
5. Filter by status (open, assigned, unassigned, closed)
6. Click conversation to view message history
7. Assign conversation to self
8. **See typing indicators when customer is typing**
9. Reply to messages - delivered instantly
10. Close conversation when resolved

## API Examples

### Start New Conversation

```javascript
POST http://localhost:3001/api/chat/conversations
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "subject": "New Chat",
  "message": "I need help with my order",
  "metadata": {
    "browser": "Chrome",
    "url": "https://example.com"
  }
}
```

### Send Message

```javascript
POST http://localhost:3001/api/chat/conversations/:id/messages
{
  "senderId": "customer-123",
  "senderName": "John Doe",
  "senderType": "customer",
  "message": "Can you check my order status?"
}
```

### Assign Conversation

```javascript
PUT http://localhost:3001/api/chat/conversations/:id/assign
{
  "staffId": "staff-1",
  "staffName": "Support Agent"
}
```

## Data Storage

Currently uses in-memory storage (arrays) for conversations and messages.

**For Production:**

- Replace with database (MongoDB, PostgreSQL, etc.)
- Add data persistence layer
- Implement proper data indexing
- Add search functionality

## Future Enhancements

### Planned Features

1. **Enhanced Typing Indicators** ✅ IMPLEMENTED
   - Show who is typing in real-time
   - Multiple user typing support

2. **WebSocket Integration** ✅ IMPLEMENTED
   - Real-time message delivery
   - Instant conversation updates
   - No polling overhead

3. **Additional Features**
   - File upload support
   - Canned responses/templates
   - Chat transcript export (PDF, email)
   - Customer satisfaction ratings
   - Chat analytics and reporting
   - Multi-language support
   - Chatbot integration
   - Browser/email notifications
   - Sound alerts
   - Read receipts

### WebSocket Implementation ✅ COMPLETED

The system now uses Socket.IO for real-time bidirectional communication:

**Backend (`backend/server.js`):**

```javascript
const http = require('http');
const socketIo = require('socket.io');

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ['http://localhost:8080', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  // Join conversation room
  socket.on('join-conversation', (conversationId) => {
    socket.join(`conversation-${conversationId}`);
  });

  // Handle new messages
  socket.on('send-message', (data) => {
    io.to(`conversation-${data.conversationId}`).emit('new-message', data.message);
  });

  // Typing indicators
  socket.on('typing', (data) => {
    socket.to(`conversation-${data.conversationId}`).emit('user-typing', data);
  });
});

server.listen(PORT);
```

**Customer Widget:**

- Connects to WebSocket on initialization
- Joins conversation room automatically
- Receives messages in real-time
- Shows typing indicators from staff
- Handles connection/disconnection gracefully

**Admin Dashboard:**

- Connects to WebSocket on page load
- Listens for new conversations globally
- Joins specific conversation rooms when viewing
- Receives all updates instantly
- No polling - purely event-driven

## Security Considerations

### Current Implementation

- Rate limiting on API endpoints
- CORS configuration
- HTML escaping to prevent XSS
- Input validation

### Recommended Additions

- Authentication for admin dashboard
- Message content filtering/moderation
- IP-based rate limiting per conversation
- Encryption for sensitive data
- Session management
- CSRF protection

## Testing

### Manual Testing Checklist

- [ ] Customer can start new conversation
- [ ] Customer can send messages
- [ ] Messages persist in localStorage
- [ ] Admin can view conversation list
- [ ] Admin can filter conversations
- [ ] Admin can send replies
- [ ] Admin can assign conversations
- [ ] Admin can close conversations
- [ ] Statistics update correctly
- [ ] Auto-refresh works in admin dashboard

### API Testing

Use the chat statistics endpoint to verify setup:

```bash
curl http://localhost:3001/api/chat/stats
```

Expected response:

```json
{
  "success": true,
  "stats": {
    "total": 0,
    "open": 0,
    "assigned": 0,
    "closed": 0,
    "unassigned": 0,
    "recent24h": 0,
    "avgResponseTime": "2 minutes"
  }
}
```

## Troubleshooting

### Chat Widget Not Appearing

- Check that `chat-widget.css` and `chat-widget.js` are loaded
- Verify no JavaScript errors in console
- Ensure DOM is fully loaded before initialization

### Admin Dashboard Not Loading

- Check that admin section exists with id `admin-chat-container`
- Verify `admin-chat.js` is loaded
- Check console for errors

### API Errors

- Verify backend server is running on port 3001
- Check CORS configuration
- Ensure chat routes are registered in server.js

### No Conversations Showing

- Check that conversations exist by calling `/api/chat/conversations`
- Verify filter settings aren't excluding all conversations
- Check for JavaScript errors in console

## Performance Optimization

### Current ✅ IMPLEMENTED

- **WebSocket for real-time updates** - eliminates polling overhead
- Pagination support (limit/offset)
- Minimal data transfer
- Conversation rooms for targeted message delivery
- Event-driven architecture

### Recommendations for Scale

- Add database for data persistence (currently in-memory)
- Implement Redis for WebSocket session management
- Add pagination for message history
- Implement lazy loading for older messages
- Cache conversation list on client
- Add database indexing for queries
- Implement message archiving for old conversations
- Use message queues for high-traffic scenarios

## Support & Maintenance

### Monitoring

- Track conversation volume
- Monitor response times
- Check server load during peak hours
- Review error logs

### Regular Tasks

- Archive closed conversations
- Clean up old localStorage data
- Review and update canned responses
- Train staff on chat features

## License & Credits

Part of KalaKruti Anand e-commerce platform.
Implemented as Issue #21 - Live Chat/In-App Support Integration.
