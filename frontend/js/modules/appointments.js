/**
 * Appointments Module
 * Handles video consultation booking functionality
 */

import { API } from '../utils/api.js';

export const Appointments = {
  selectedDate: null,
  selectedTime: null,
  currentMonth: new Date().getMonth(),
  currentYear: new Date().getFullYear(),
  consultationType: 'general',
  linkedOrderId: null,

  /**
   * Initialize appointments module
   */
  init() {
    this.setupEventListeners();
    this.generateCalendar();
  },

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Consultation type selection
    const typeGeneral = document.getElementById('type-general');
    const typeOrder = document.getElementById('type-order');

    if (typeGeneral) {
      typeGeneral.addEventListener('click', () => this.selectConsultationType('general'));
    }
    if (typeOrder) {
      typeOrder.addEventListener('click', () => this.selectConsultationType('order'));
    }

    // Order lookup
    const findOrderBtn = document.getElementById('find-order-btn');
    if (findOrderBtn) {
      findOrderBtn.addEventListener('click', () => this.lookupOrder());
    }

    // Calendar navigation
    const prevMonth = document.getElementById('prev-month');
    const nextMonth = document.getElementById('next-month');

    if (prevMonth) {
      prevMonth.addEventListener('click', () => {
        this.currentMonth--;
        if (this.currentMonth < 0) {
          this.currentMonth = 11;
          this.currentYear--;
        }
        this.generateCalendar();
      });
    }

    if (nextMonth) {
      nextMonth.addEventListener('click', () => {
        this.currentMonth++;
        if (this.currentMonth > 11) {
          this.currentMonth = 0;
          this.currentYear++;
        }
        this.generateCalendar();
      });
    }

    // Customer info validation
    const customerName = document.getElementById('customer-name');
    const customerEmail = document.getElementById('customer-email');

    if (customerName) {
      customerName.addEventListener('input', () => this.validateForm());
    }
    if (customerEmail) {
      customerEmail.addEventListener('input', () => this.validateForm());
    }

    // Book button
    const bookBtn = document.getElementById('book-btn');
    if (bookBtn) {
      bookBtn.addEventListener('click', () => this.bookAppointment());
    }
  },

  /**
   * Select consultation type
   */
  selectConsultationType(type) {
    this.consultationType = type;

    const typeGeneral = document.getElementById('type-general');
    const typeOrder = document.getElementById('type-order');
    const orderLookup = document.getElementById('order-lookup');
    const orderInfo = document.getElementById('order-info');

    if (typeGeneral) {
      typeGeneral.classList.toggle('selected', type === 'general');
    }
    if (typeOrder) {
      typeOrder.classList.toggle('selected', type === 'order');
    }
    if (orderLookup) {
      orderLookup.classList.toggle('active', type === 'order');
    }

    // Reset order selection
    if (type === 'general') {
      this.linkedOrderId = null;
      if (orderInfo) {
        orderInfo.classList.remove('active');
      }
    }
  },

  /**
   * Look up customer order
   */
  async lookupOrder() {
    const orderIdInput = document.getElementById('order-id');
    const searchValue = orderIdInput?.value.trim();

    if (!searchValue) {
      alert('Please enter an order ID or email address');
      return;
    }

    try {
      const orders = await API.getOrders();
      const order = orders.find(
        (o) => o.id === searchValue || o.customer.email.toLowerCase() === searchValue.toLowerCase()
      );

      if (order) {
        this.linkedOrderId = order.id;
        this.displayOrderInfo(order);
      } else {
        alert('No order found. Please check your order ID or email address.');
      }
    } catch (error) {
      console.error('Error looking up order:', error);
      alert('Error finding order. You can still book a general consultation.');
    }
  },

  /**
   * Display order information
   */
  displayOrderInfo(order) {
    const orderInfo = document.getElementById('order-info');
    if (!orderInfo) return;

    const orderDate = new Date(order.createdAt).toLocaleDateString();

    orderInfo.innerHTML = `
      <h4 style="margin-top: 0; color: #2e7d32;">✅ Order Found!</h4>
      <p><strong>Order ID:</strong> ${order.id}</p>
      <p><strong>Date:</strong> ${orderDate}</p>
      <p><strong>Status:</strong> ${order.status}</p>
      <p><strong>Items:</strong> ${order.items.length} item(s)</p>
      <p style="margin-bottom: 0;"><strong>Total:</strong> $${order.total.toFixed(2)}</p>
    `;
    orderInfo.classList.add('active');

    // Auto-fill customer info
    const customerName = document.getElementById('customer-name');
    const customerEmail = document.getElementById('customer-email');
    const customerPhone = document.getElementById('customer-phone');
    const customerNotes = document.getElementById('customer-notes');

    if (customerName) customerName.value = order.customer.name;
    if (customerEmail) customerEmail.value = order.customer.email;
    if (customerPhone) customerPhone.value = order.customer.phone || '';

    // Pre-fill notes
    if (customerNotes && !customerNotes.value) {
      customerNotes.value = `Discussion regarding Order #${order.id} (placed on ${orderDate})`;
    }
  },

  /**
   * Generate calendar
   */
  generateCalendar() {
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const calendar = document.getElementById('calendar');
    const monthLabel = document.getElementById('current-month');

    if (!calendar || !monthLabel) return;

    monthLabel.textContent = firstDay.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });

    calendar.innerHTML = '';

    // Days of week headers
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((day) => {
      const header = document.createElement('div');
      header.textContent = day;
      header.style.fontWeight = '600';
      header.style.fontSize = '12px';
      header.style.color = '#666';
      calendar.appendChild(header);
    });

    // Empty cells before first day
    for (let i = 0; i < firstDay.getDay(); i++) {
      const empty = document.createElement('div');
      calendar.appendChild(empty);
    }

    // Days
    const today = new Date();
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(this.currentYear, this.currentMonth, day);
      const dayEl = document.createElement('div');
      dayEl.className = 'calendar-day';
      dayEl.textContent = day;

      // Disable past dates and weekends
      if (date < today || date.getDay() === 0 || date.getDay() === 6) {
        dayEl.classList.add('disabled');
      } else {
        dayEl.addEventListener('click', () => this.selectDate(date));
      }

      if (date.toDateString() === today.toDateString()) {
        dayEl.classList.add('today');
      }

      calendar.appendChild(dayEl);
    }
  },

  /**
   * Select date
   */
  selectDate(date) {
    this.selectedDate = date;
    document.querySelectorAll('.calendar-day').forEach((d) => d.classList.remove('selected'));
    event.target.classList.add('selected');

    const summaryDate = document.getElementById('summary-date');
    if (summaryDate) {
      summaryDate.textContent = date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });
    }

    this.loadTimeSlots(date);
    this.validateForm();
  },

  /**
   * Load time slots
   */
  async loadTimeSlots(date) {
    const timeSlotsEl = document.getElementById('time-slots');
    if (!timeSlotsEl) return;

    timeSlotsEl.innerHTML =
      '<div style="grid-column: 1/-1; text-align: center; padding: 20px;">Loading...</div>';

    try {
      const dateStr = date.toISOString().split('T')[0];
      const response = await API.get('appointments/availability', {
        staffId: 'staff_1',
        date: dateStr,
      });

      let slots = [];
      if (response.success && response.data) {
        slots = Object.values(response.data).filter(
          (item) => item && typeof item === 'object' && item.time
        );
      }

      if (slots.length === 0) {
        timeSlotsEl.innerHTML =
          '<div style="grid-column: 1/-1; text-align: center; padding: 20px;">No slots available for this date</div>';
        return;
      }

      timeSlotsEl.innerHTML = '';
      slots.forEach((slot) => {
        const slotEl = document.createElement('div');
        slotEl.className = 'time-slot';

        // Convert 24-hour format to 12-hour with AM/PM
        const [hours, minutes] = slot.time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        const displayTime = `${displayHour}:${minutes} ${ampm}`;

        slotEl.textContent = displayTime;
        slotEl.addEventListener('click', () => this.selectTime(displayTime));
        timeSlotsEl.appendChild(slotEl);
      });
    } catch (error) {
      console.error('Error loading time slots:', error);
      timeSlotsEl.innerHTML =
        '<div style="grid-column: 1/-1; text-align: center; padding: 20px; color: red;">Error loading slots. Please try again.</div>';
    }
  },

  /**
   * Select time
   */
  selectTime(time) {
    this.selectedTime = time;
    document.querySelectorAll('.time-slot').forEach((t) => t.classList.remove('selected'));
    event.target.classList.add('selected');

    const summaryTime = document.getElementById('summary-time');
    if (summaryTime) {
      summaryTime.textContent = time;
    }

    this.validateForm();
  },

  /**
   * Validate form
   */
  validateForm() {
    const customerName = document.getElementById('customer-name');
    const customerEmail = document.getElementById('customer-email');
    const bookBtn = document.getElementById('book-btn');

    if (bookBtn) {
      bookBtn.disabled = !(
        this.selectedDate &&
        this.selectedTime &&
        customerName?.value &&
        customerEmail?.value
      );
    }
  },

  /**
   * Book appointment
   */
  async bookAppointment() {
    const bookBtn = document.getElementById('book-btn');
    if (!bookBtn) return;

    bookBtn.disabled = true;
    bookBtn.textContent = 'Booking...';

    try {
      const dateStr = this.selectedDate.toISOString().split('T')[0];
      const appointmentData = {
        staffId: 'staff_1',
        date: dateStr,
        time: this.selectedTime,
        duration: 30,
        customerName: document.getElementById('customer-name').value,
        customerEmail: document.getElementById('customer-email').value,
        customerPhone: document.getElementById('customer-phone').value,
        notes: document.getElementById('customer-notes').value,
        consultationType: this.consultationType,
      };

      // Add order ID if this is an order-related consultation
      if (this.consultationType === 'order' && this.linkedOrderId) {
        appointmentData.orderId = this.linkedOrderId;
      }

      // Include active customization if available
      const savedDesign = localStorage.getItem('customDesign');
      if (savedDesign) {
        try {
          appointmentData.customization = JSON.parse(savedDesign);
          console.log('✅ Customization attached to appointment');
        } catch (e) {
          console.warn('Could not parse saved customization');
        }
      }

      const response = await API.post('appointments', appointmentData);

      if (response.success) {
        const appointment = response.data;
        const consultationUrl = `/video-consultation.html?room=${appointment.roomId}&appointment=${appointment.id}&name=${encodeURIComponent(appointment.customerName)}&role=customer`;

        const consultationLink = document.getElementById('consultation-link');
        if (consultationLink) {
          consultationLink.innerHTML = `
            <a href="${consultationUrl}" target="_blank" style="color: white; text-decoration: underline;">
              Join Consultation
            </a>
          `;
        }

        const successMessage = document.getElementById('success-message');
        if (successMessage) {
          successMessage.classList.add('active');
        }
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      alert('Failed to book appointment. Please try again.');
      bookBtn.disabled = false;
      bookBtn.textContent = 'Complete Booking';
    }
  },
};
