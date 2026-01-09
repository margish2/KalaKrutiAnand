/**
 * Newsletter Subscriber Model
 * Manages newsletter subscription data
 */

class NewsletterSubscriber {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.email = data.email.toLowerCase().trim();
    this.consent = data.consent || false;
    this.consentDate = data.consentDate || new Date().toISOString();
    this.status = data.status || 'active'; // active, unsubscribed
    this.source = data.source || 'website'; // website, checkout, etc.
    this.subscribedAt = data.subscribedAt || new Date().toISOString();
    this.unsubscribedAt = data.unsubscribedAt || null;
    this.ipAddress = data.ipAddress || null;
    this.userAgent = data.userAgent || null;
  }

  // Generate unique subscriber I
  generateId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);
    return `SUB-${timestamp}-${random}`;
  }

  // Validate email format

  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Check if email is disposable/temporary
  static isDisposableEmail(email) {
    const disposableDomains = [
      'tempmail.com',
      '10minutemail.com',
      'guerrillamail.com',
      'throwaway.email',
      'temp-mail.org',
    ];
    const domain = email.split('@')[1]?.toLowerCase();
    return disposableDomains.includes(domain);
  }

  // Unsubscribe user
  unsubscribe() {
    this.status = 'unsubscribed';
    this.unsubscribedAt = new Date().toISOString();
  }

  // Resubscribe user
  resubscribe() {
    this.status = 'active';
    this.unsubscribedAt = null;
    this.subscribedAt = new Date().toISOString();
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      email: this.email,
      consent: this.consent,
      consentDate: this.consentDate,
      status: this.status,
      source: this.source,
      subscribedAt: this.subscribedAt,
      unsubscribedAt: this.unsubscribedAt,
    };
  }
}

module.exports = NewsletterSubscriber;
