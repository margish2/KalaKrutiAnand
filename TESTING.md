# Live Chat WebSocket Testing Guide

## ✅ Servers Running

- **Backend**: http://localhost:3001 (with WebSocket support)
- **Frontend**: http://localhost:8080
- **Chat API**: http://localhost:3001/api/chat/\*

## 🧪 Testing Steps

### 1. Test Customer Chat Widget

**Open in Browser**: http://localhost:8080

1. **Check WebSocket Connection**
   - Open browser DevTools (F12)
   - Go to Console tab
   - Look for: `Connected to chat server`
   - If you see this, WebSocket is connected! ✅

2. **Start a Conversation**
   - Look for the purple chat button in bottom-right corner
   - Click the chat button
   - Enter your name (e.g., "John Doe")
   - Enter email (optional)
   - Type a message: "Hello, I need help!"
   - Click send
   - You should see your message appear instantly

3. **Check Console Logs**
   - Open Console (F12)
   - You should see WebSocket events:
     - `Connected to chat server`
     - Socket ID displayed

### 2. Test Admin Dashboard

**Open Admin Panel**: http://localhost:8080/admin.html

1. **Navigate to Live Chat**
   - Click "💬 Live Chat" in the sidebar
   - Check Console for: `Admin connected to chat server`

2. **View New Conversation**
   - The conversation from the customer should appear instantly
   - Look for the customer name and message
   - Statistics should show: 1 Open, 1 Unassigned

3. **Reply to Customer**
   - Click on the conversation
   - Type a reply: "Hi! How can I help you?"
   - Click "Send Message"
   - Message should appear immediately (no page refresh)

### 3. Test Real-Time Features

**Use Two Browser Windows Side-by-Side:**

**Window 1**: http://localhost:8080 (Customer)
**Window 2**: http://localhost:8080/admin.html (Admin)

#### Test Instant Messaging

1. In customer window: Send "Is this instant?"
2. In admin window: Message appears immediately (< 1 second) ✅
3. In admin window: Reply "Yes, it's real-time!"
4. In customer window: Reply appears immediately ✅

#### Test Typing Indicators (Future Feature)

- When customer types, admin should see typing indicator
- When admin types, customer should see typing indicator
- Indicators disappear when typing stops

#### Test Conversation Assignment

1. In admin window: Click "Assign to Me" button
2. Status changes to "Assigned" instantly
3. System message appears: "Conversation assigned to Support Agent"
4. Both windows update without refresh ✅

#### Test Conversation Close

1. In admin window: Click "Close" button
2. Status changes to "Closed" instantly
3. System message appears in both windows
4. Customer sees: "This conversation has been closed..." ✅

### 4. Test WebSocket Reconnection

1. **Stop Backend Server**
   - In backend terminal, press Ctrl+C
   - Both browser consoles show: `Disconnected from chat server`

2. **Restart Backend**
   - Run: `cd backend; node server.js`
   - Both browsers reconnect automatically
   - Console shows: `Connected to chat server` ✅

### 5. Test Multiple Conversations

1. **Open Incognito Window**: http://localhost:8080
2. **Start Second Conversation**
   - Click chat button
   - Enter different name: "Jane Smith"
   - Send message: "I have a question"
3. **Check Admin Dashboard**
   - New conversation appears instantly
   - Statistics update: 2 Open, 2 Unassigned
   - No page refresh needed! ✅

### 6. Browser Console Tests

**Open DevTools Console (F12) and run:**

```javascript
// Check if Socket.IO is loaded
typeof io !== 'undefined'; // Should return true

// Check customer widget connection
chatWidget.socket.connected; // Should return true

// Check admin dashboard connection (on admin page)
adminChatDashboard.socket.connected; // Should return true

// View current conversation ID
chatWidget.conversationId; // Should show conversation ID

// View messages
chatWidget.messages; // Array of messages
```

### 7. Network Tab Testing

**DevTools → Network Tab:**

1. **Filter by WS (WebSocket)**
   - Look for connection to `localhost:3001`
   - Status should be "101 Switching Protocols"
   - Connection stays open (not closed)

2. **View WebSocket Frames**
   - Click on the WebSocket connection
   - Go to "Messages" or "Frames" tab
   - See real-time events:
     - `42["new-message",{...}]` when messages sent
     - `42["conversation-assigned",{...}]` when assigned
     - Heartbeat pings (2 and 3)

### 8. Performance Comparison

**Before (Polling):**

- Network tab shows HTTP request every 10 seconds
- 6 requests per minute
- 360 requests per hour

**After (WebSocket):**

- Single WebSocket connection
- Events only when needed
- Minimal bandwidth usage ✅

## 🎯 Success Criteria

✅ **WebSocket Connection**

- Console shows "Connected to chat server"
- Network tab shows open WebSocket connection

✅ **Instant Messaging**

- Messages appear in < 1 second
- No page refresh needed
- Both parties see messages instantly

✅ **Live Updates**

- New conversations appear immediately in admin
- Status changes propagate instantly
- Statistics update without refresh

✅ **No Polling**

- Network tab shows NO repeated HTTP requests
- Only WebSocket events

✅ **Typing Indicators**

- Appear when user is typing
- Disappear when stopped

✅ **Reconnection**

- Automatic reconnection after disconnect
- No data loss

## 🐛 Troubleshooting

### WebSocket Not Connecting

**Check Console:**

```
Error: WebSocket connection failed
```

**Solutions:**

1. Verify backend is running on port 3001
2. Check CORS configuration in server.js
3. Ensure Socket.IO CDN script is loaded
4. Clear browser cache and reload

### Messages Not Appearing

**Check:**

1. WebSocket connection status
2. Conversation room membership (console logs)
3. Browser console for JavaScript errors

### Backend Shows "Port Already in Use"

**Solution:**

```powershell
# Kill process on port 3001
Get-NetTCPConnection -LocalPort 3001 | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

## 📊 What to Look For

### Console Logs (Customer)

```
Connected to chat server
Socket ID: xyz123
📥 Socket xyz123 joined conversation conv-123
💬 Message sent to conversation conv-123
```

### Console Logs (Admin)

```
Admin connected to chat server
Socket ID: abc456
📥 Socket abc456 joined conversation conv-123
💬 Message sent to conversation conv-123
```

### WebSocket Events

- `connect` - Connection established
- `new-message` - Message received
- `conversation-assigned` - Assignment notification
- `conversation-closed` - Closure notification
- `new-conversation` - New conversation (admin only)
- `user-typing` - Typing indicator
- `disconnect` - Connection lost

## 🎉 Expected Behavior

1. **Customer sends message** → Admin sees it instantly (< 100ms)
2. **Admin replies** → Customer sees it instantly (< 100ms)
3. **Admin assigns conversation** → Status updates everywhere (< 100ms)
4. **Customer opens chat** → Auto-connects to WebSocket
5. **Admin opens dashboard** → Auto-connects and joins rooms
6. **Network fails** → Auto-reconnects when restored
7. **Multiple admins viewing** → All see same updates simultaneously

## 📝 Test Checklist

- [ ] Backend server running on port 3001
- [ ] Frontend server running on port 8080
- [ ] Customer widget shows chat button
- [ ] Chat button opens chat window
- [ ] Customer can send messages
- [ ] Admin dashboard loads Live Chat section
- [ ] Admin sees new conversations instantly
- [ ] Admin can view conversation messages
- [ ] Admin can send replies
- [ ] Messages appear in real-time (both sides)
- [ ] Conversation assignment works
- [ ] Status changes propagate instantly
- [ ] Statistics update without refresh
- [ ] WebSocket stays connected
- [ ] No HTTP polling in Network tab
- [ ] Console shows WebSocket connection
- [ ] Typing indicators work (if implemented)
- [ ] Multiple conversations work
- [ ] Reconnection after disconnect works

## 🚀 Next: Production Testing

Once local testing passes:

1. Deploy to staging environment
2. Test with real network latency
3. Test with multiple users simultaneously
4. Load test WebSocket connections
5. Test mobile devices
6. Test different browsers
7. Monitor WebSocket connection stability

---

**Current Status**: ✅ All systems running and ready to test!

**Start here**: http://localhost:8080
**Admin panel**: http://localhost:8080/admin.html
