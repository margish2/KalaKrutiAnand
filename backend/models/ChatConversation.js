/**
 * Chat Conversation Model
 * Represents a chat conversation between customer and staff
 */

class ChatConversation {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.customerId = data.customerId || '';
    this.customerName = data.customerName || 'Guest';
    this.customerEmail = data.customerEmail || '';
    this.assignedStaffId = data.assignedStaffId || null;
    this.assignedStaffName = data.assignedStaffName || null;
    this.status = data.status || 'open'; // 'open', 'assigned', 'closed'
    this.priority = data.priority || 'normal'; // 'low', 'normal', 'high', 'urgent'
    this.subject = data.subject || '';
    this.tags = data.tags || [];
    this.startedAt = data.startedAt || new Date().toISOString();
    this.lastMessageAt = data.lastMessageAt || new Date().toISOString();
    this.closedAt = data.closedAt || null;
    this.unreadCount = data.unreadCount || 0;
    this.messageCount = data.messageCount || 0;
    this.metadata = data.metadata || {
      browser: '',
      os: '',
      ip: '',
      referrer: '',
    };
  }

  generateId() {
    return `conv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  assignToStaff(staffId, staffName) {
    this.assignedStaffId = staffId;
    this.assignedStaffName = staffName;
    this.status = 'assigned';
    return this;
  }

  close() {
    this.status = 'closed';
    this.closedAt = new Date().toISOString();
    return this;
  }

  reopen() {
    this.status = 'open';
    this.closedAt = null;
    return this;
  }

  incrementUnreadCount() {
    this.unreadCount += 1;
    return this;
  }

  resetUnreadCount() {
    this.unreadCount = 0;
    return this;
  }

  incrementMessageCount() {
    this.messageCount += 1;
    this.lastMessageAt = new Date().toISOString();
    return this;
  }

  addTag(tag) {
    if (!this.tags.includes(tag)) {
      this.tags.push(tag);
    }
    return this;
  }

  removeTag(tag) {
    this.tags = this.tags.filter((t) => t !== tag);
    return this;
  }

  setPriority(priority) {
    const validPriorities = ['low', 'normal', 'high', 'urgent'];
    if (validPriorities.includes(priority)) {
      this.priority = priority;
    }
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      customerId: this.customerId,
      customerName: this.customerName,
      customerEmail: this.customerEmail,
      assignedStaffId: this.assignedStaffId,
      assignedStaffName: this.assignedStaffName,
      status: this.status,
      priority: this.priority,
      subject: this.subject,
      tags: this.tags,
      startedAt: this.startedAt,
      lastMessageAt: this.lastMessageAt,
      closedAt: this.closedAt,
      unreadCount: this.unreadCount,
      messageCount: this.messageCount,
      metadata: this.metadata,
    };
  }
}

module.exports = ChatConversation;
