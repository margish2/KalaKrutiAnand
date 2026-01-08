/**
 * Appointments Routes
 * Handles video consultation appointment scheduling and management
 */

const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');

// In-memory appointments storage (use database in production)
const appointments = [];
let appointmentIdCounter = 1;

// Staff availability (default 9 AM - 5 PM, Monday-Friday)
const staffAvailability = {
  staff_1: {
    name: 'Dr. Anand',
    role: 'Consultant',
    timeSlots: generateTimeSlots(),
    bookedSlots: [],
  },
};

// Generate default time slots (30-minute intervals, 9 AM - 5 PM)
function generateTimeSlots() {
  const slots = [];
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

  days.forEach((day) => {
    for (let hour = 9; hour < 17; hour++) {
      for (let minute of [0, 30]) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push({
          day,
          time: timeString,
          duration: 30, // minutes
        });
      }
    }
  });

  return slots;
}

/**
 * Get available time slots
 * GET /api/appointments/availability
 */
router.get('/availability', optionalAuth, async (req, res) => {
  try {
    const { staffId, date } = req.query;

    // Get staff or all staff
    const staff = staffId ? staffAvailability[staffId] : Object.values(staffAvailability);

    if (!staff) {
      return res.status(404).json({
        success: false,
        error: 'Staff member not found',
      });
    }

    // Filter available slots (not booked)
    const availableSlots = staffId
      ? filterAvailableSlots(staffAvailability[staffId], date)
      : Object.entries(staffAvailability).map(([id, staffMember]) => ({
          staffId: id,
          name: staffMember.name,
          role: staffMember.role,
          availableSlots: filterAvailableSlots(staffMember, date),
        }));

    res.json({
      success: true,
      data: staffId ? { staffId, ...availableSlots } : availableSlots,
    });
  } catch (error) {
    console.error('Error fetching availability:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch availability',
    });
  }
});

// Filter available slots for a staff member
function filterAvailableSlots(staffMember, date) {
  if (!date) {
    return staffMember.timeSlots;
  }

  const requestedDate = new Date(date);
  const dayName = requestedDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  // Get slots for the requested day
  const daySlots = staffMember.timeSlots.filter((slot) => slot.day === dayName);

  // Filter out booked slots
  const bookedTimes = staffMember.bookedSlots
    .filter((booking) => booking.date === date)
    .map((booking) => booking.time);

  return daySlots.filter((slot) => !bookedTimes.includes(slot.time));
}

/**
 * Book an appointment
 * POST /api/appointments
 */
router.post('/', optionalAuth, async (req, res) => {
  try {
    const {
      staffId,
      date,
      time,
      duration,
      customerName,
      customerEmail,
      customerPhone,
      notes,
      customization,
      orderNumber,
    } = req.body;

    // Validation
    if (!staffId || !date || !time || !customerName || !customerEmail) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
      });
    }

    const staff = staffAvailability[staffId];
    if (!staff) {
      return res.status(404).json({
        success: false,
        error: 'Staff member not found',
      });
    }

    // Check if slot is available
    const isBooked = staff.bookedSlots.some(
      (booking) => booking.date === date && booking.time === time
    );

    if (isBooked) {
      return res.status(409).json({
        success: false,
        error: 'Time slot is already booked',
      });
    }

    // Create appointment
    const appointment = {
      id: `apt_${appointmentIdCounter++}`,
      staffId,
      staffName: staff.name,
      date,
      time,
      duration: duration || 30,
      customerName,
      customerEmail,
      customerPhone: customerPhone || '',
      notes: notes || '',
      customization: customization || null,
      orderNumber: orderNumber || null,
      status: 'scheduled', // scheduled, completed, cancelled, no-show
      roomId: `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    appointments.push(appointment);

    // Mark slot as booked
    staff.bookedSlots.push({
      appointmentId: appointment.id,
      date,
      time,
    });

    res.status(201).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    console.error('Error booking appointment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to book appointment',
    });
  }
});

/**
 * Get all appointments
 * GET /api/appointments
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { status, staffId, customerEmail, date } = req.query;

    let filtered = [...appointments];

    // Filter by status
    if (status) {
      filtered = filtered.filter((apt) => apt.status === status);
    }

    // Filter by staff
    if (staffId) {
      filtered = filtered.filter((apt) => apt.staffId === staffId);
    }

    // Filter by customer email
    if (customerEmail) {
      filtered = filtered.filter((apt) => apt.customerEmail === customerEmail);
    }

    // Filter by date
    if (date) {
      filtered = filtered.filter((apt) => apt.date === date);
    }

    // Sort by date and time (newest first)
    filtered.sort((a, b) => {
      const dateCompare = new Date(b.date) - new Date(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.time.localeCompare(a.time);
    });

    res.json({
      success: true,
      data: filtered,
      total: filtered.length,
    });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch appointments',
    });
  }
});

/**
 * Get appointment by ID
 * GET /api/appointments/:id
 */
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const appointment = appointments.find((apt) => apt.id === req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found',
      });
    }

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    console.error('Error fetching appointment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch appointment',
    });
  }
});

/**
 * Update appointment status
 * PATCH /api/appointments/:id
 */
router.patch('/:id', optionalAuth, async (req, res) => {
  try {
    const { status, notes } = req.body;

    const appointment = appointments.find((apt) => apt.id === req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found',
      });
    }

    // Update fields
    if (status) appointment.status = status;
    if (notes !== undefined) appointment.notes = notes;
    appointment.updatedAt = new Date().toISOString();

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update appointment',
    });
  }
});

/**
 * Cancel appointment
 * DELETE /api/appointments/:id
 */
router.delete('/:id', optionalAuth, async (req, res) => {
  try {
    const appointmentIndex = appointments.findIndex((apt) => apt.id === req.params.id);

    if (appointmentIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found',
      });
    }

    const appointment = appointments[appointmentIndex];

    // Remove from booked slots
    const staff = staffAvailability[appointment.staffId];
    if (staff) {
      staff.bookedSlots = staff.bookedSlots.filter((slot) => slot.appointmentId !== appointment.id);
    }

    // Update status instead of deleting
    appointment.status = 'cancelled';
    appointment.updatedAt = new Date().toISOString();

    res.json({
      success: true,
      message: 'Appointment cancelled',
      data: appointment,
    });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel appointment',
    });
  }
});

module.exports = router;
