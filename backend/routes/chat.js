/**
 * Chat Routes
 * API endpoints for live chat functionality
 */

const express = require('express');
const router = express.Router();
const ChatConversation = require('../models/ChatConversation');
const ChatMessage = require('../models/ChatMessage');

// In-memory storage (replace with database in production)
const conversations = [];
const messages = [];

// Get all conversations (admin)
router.get('/conversations', (req, res) => {
  try {
    const { status, assignedTo, limit = 50, offset = 0 } = req.query;

    let filtered = [...conversations];

    // Filter by status
    if (status) {
      filtered = filtered.filter((conv) => conv.status === status);
    }

    // Filter by assigned staff
    if (assignedTo) {
      filtered = filtered.filter((conv) => conv.assignedStaffId === assignedTo);
    }

    // Sort by last message time (most recent first)
    filtered.sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));

    // Paginate
    const total = filtered.length;
    const paginated = filtered.slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    res.json({
      success: true,
      conversations: paginated.map((conv) => conv.toJSON()),
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversations',
    });
  }
});

// Get specific conversation
router.get('/conversations/:id', (req, res) => {
  try {
    const { id } = req.params;
    const conversation = conversations.find((conv) => conv.id === id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    res.json({
      success: true,
      conversation: conversation.toJSON(),
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversation',
    });
  }
});

// Start new conversation
router.post('/conversations', (req, res) => {
  try {
    const { customerName, customerEmail, customerId, subject, message, metadata } = req.body;

    // Validate required fields
    if (!customerName || !message) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and message are required',
      });
    }

    // Create new conversation
    const conversation = new ChatConversation({
      customerId: customerId || `guest-${Date.now()}`,
      customerName,
      customerEmail: customerEmail || '',
      subject: subject || 'New Chat',
      metadata: metadata || {},
    });

    conversations.push(conversation);

    // Create initial message
    const chatMessage = new ChatMessage({
      conversationId: conversation.id,
      senderId: conversation.customerId,
      senderName: customerName,
      senderType: 'customer',
      message,
    });

    messages.push(chatMessage);
    conversation.incrementMessageCount();

    // Emit WebSocket event for new conversation
    const io = req.app.get('io');
    if (io) {
      io.emit('new-conversation', conversation.toJSON());
    }

    res.status(201).json({
      success: true,
      conversation: conversation.toJSON(),
      message: chatMessage.toJSON(),
    });
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create conversation',
    });
  }
});

// Get messages for a conversation
router.get('/conversations/:id/messages', (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 100, offset = 0 } = req.query;

    const conversation = conversations.find((conv) => conv.id === id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    const conversationMessages = messages
      .filter((msg) => msg.conversationId === id)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    const total = conversationMessages.length;
    const paginated = conversationMessages.slice(
      parseInt(offset),
      parseInt(offset) + parseInt(limit)
    );

    res.json({
      success: true,
      messages: paginated.map((msg) => msg.toJSON()),
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages',
    });
  }
});

// Send message
router.post('/conversations/:id/messages', (req, res) => {
  try {
    const { id } = req.params;
    const { senderId, senderName, senderType, message, type = 'text' } = req.body;

    const conversation = conversations.find((conv) => conv.id === id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    // Validate required fields
    if (!senderId || !senderName || !senderType || !message) {
      return res.status(400).json({
        success: false,
        message: 'Sender ID, name, type, and message are required',
      });
    }

    // Create message
    const chatMessage = new ChatMessage({
      conversationId: id,
      senderId,
      senderName,
      senderType,
      message,
      type,
    });

    messages.push(chatMessage);
    conversation.incrementMessageCount();

    // Increment unread count if customer sent message
    if (senderType === 'customer') {
      conversation.incrementUnreadCount();
    }

    // Emit WebSocket event for new message
    const io = req.app.get('io');
    if (io) {
      io.to(`conversation-${id}`).emit('new-message', chatMessage.toJSON());
    }

    res.status(201).json({
      success: true,
      message: chatMessage.toJSON(),
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
    });
  }
});

// Assign conversation to staff
router.put('/conversations/:id/assign', (req, res) => {
  try {
    const { id } = req.params;
    const { staffId, staffName } = req.body;

    const conversation = conversations.find((conv) => conv.id === id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (!staffId || !staffName) {
      return res.status(400).json({
        success: false,
        message: 'Staff ID and name are required',
      });
    }

    conversation.assignToStaff(staffId, staffName);

    // Create system message
    const systemMessage = new ChatMessage({
      conversationId: id,
      senderId: 'system',
      senderName: 'System',
      senderType: 'system',
      message: `Conversation assigned to ${staffName}`,
      type: 'system',
    });

    messages.push(systemMessage);

    // Emit WebSocket event for assignment
    const io = req.app.get('io');
    if (io) {
      io.to(`conversation-${id}`).emit('conversation-assigned', {
        staffId,
        staffName,
        conversation: conversation.toJSON(),
      });
      io.emit('conversation-updated', conversation.toJSON());
    }

    res.json({
      success: true,
      conversation: conversation.toJSON(),
    });
  } catch (error) {
    console.error('Error assigning conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign conversation',
    });
  }
});

// Close conversation
router.put('/conversations/:id/close', (req, res) => {
  try {
    const { id } = req.params;
    const conversation = conversations.find((conv) => conv.id === id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    conversation.close();

    // Create system message
    const systemMessage = new ChatMessage({
      conversationId: id,
      senderId: 'system',
      senderName: 'System',
      senderType: 'system',
      message: 'Conversation closed',
      type: 'system',
    });

    messages.push(systemMessage);

    // Emit WebSocket event for conversation close
    const io = req.app.get('io');
    if (io) {
      io.to(`conversation-${id}`).emit('conversation-closed', {
        conversation: conversation.toJSON(),
      });
      io.emit('conversation-updated', conversation.toJSON());
    }

    res.json({
      success: true,
      conversation: conversation.toJSON(),
    });
  } catch (error) {
    console.error('Error closing conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to close conversation',
    });
  }
});

// Get chat statistics
router.get('/stats', (req, res) => {
  try {
    const total = conversations.length;
    const open = conversations.filter((conv) => conv.status === 'open').length;
    const assigned = conversations.filter((conv) => conv.status === 'assigned').length;
    const closed = conversations.filter((conv) => conv.status === 'closed').length;
    const unassigned = conversations.filter(
      (conv) => conv.status === 'open' && !conv.assignedStaffId
    ).length;

    // Calculate average response time (placeholder)
    const avgResponseTime = '2 minutes';

    // Get conversations from last 24 hours
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const recent = conversations.filter((conv) => conv.startedAt > last24Hours).length;

    res.json({
      success: true,
      stats: {
        total,
        open,
        assigned,
        closed,
        unassigned,
        recent24h: recent,
        avgResponseTime,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
    });
  }
});

module.exports = router;
