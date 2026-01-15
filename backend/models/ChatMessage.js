/**
 * Chat Message Model
 * Represents individual messages in chat conversations
 */

class ChatMessage {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.conversationId = data.conversationId || '';
    this.senderId = data.senderId || '';
    this.senderName = data.senderName || 'Guest';
    this.senderType = data.senderType || 'customer'; // 'customer' or 'staff'
    this.message = data.message || '';
    this.timestamp = data.timestamp || new Date().toISOString();
    this.read = data.read || false;
    this.type = data.type || 'text'; // 'text', 'system', 'file'
    this.metadata = data.metadata || {};
  }

  generateId() {
    return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  markAsRead() {
    this.read = true;
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      conversationId: this.conversationId,
      senderId: this.senderId,
      senderName: this.senderName,
      senderType: this.senderType,
      message: this.message,
      timestamp: this.timestamp,
      read: this.read,
      type: this.type,
      metadata: this.metadata,
    };
  }
}

module.exports = ChatMessage;
