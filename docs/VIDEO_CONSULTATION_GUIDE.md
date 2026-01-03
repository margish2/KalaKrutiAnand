# Live Video Consultation Feature - User Guide

## Overview
The Live Video Consultation feature provides a complete WebRTC-based video calling system for KalaKruti Anand. Customers can book consultations, and staff can manage appointments through the admin panel.

## Key Features
- **100% Free**: Uses WebRTC for peer-to-peer video, no API costs
- **Real-time Communication**: Socket.io for signaling and chat
- **Appointment Scheduling**: 30-minute slots, Monday-Friday 9 AM-5 PM
- **GDPR/CCPA Compliant**: Consent modal before joining calls
- **Admin Management**: Full appointments dashboard with filters and actions

## Architecture

### Backend Components
1. **Signaling Server** (`backend/signaling/signaling-server.js`)
   - Manages WebRTC room connections
   - Handles SDP offers/answers and ICE candidates
   - Supports in-call chat and media controls
   - Auto-cleanup after 2 hours

2. **Appointments API** (`backend/routes/appointments.js`)
   - GET `/api/appointments/availability` - Available time slots
   - POST `/api/appointments` - Book appointment
   - GET `/api/appointments` - List appointments (with filters)
   - GET `/api/appointments/:id` - Get appointment details
   - PATCH `/api/appointments/:id` - Update status/notes
   - DELETE `/api/appointments/:id` - Cancel appointment

### Frontend Components
1. **Booking Interface** (`frontend/book-consultation.html`)
   - Interactive calendar widget
   - Time slot selection
   - Customer information form
   - Booking confirmation with join link

2. **Video Consultation UI** (`frontend/video-consultation.html`)
   - Full-screen video interface
   - Local and remote video streams
   - Controls: mute, camera toggle, end call, chat
   - Call timer
   - GDPR/CCPA consent modal

3. **Video Call Module** (`frontend/js/modules/video-call.js`)
   - WebRTC peer connection management
   - Local media access (camera/microphone)
   - Signaling through Socket.io
   - Media controls and chat functionality

4. **Admin Panel** (`frontend/admin.html`)
   - Consultations section with:
     - Filter by status (scheduled/completed/cancelled/no-show)
     - Filter by date (all/today/upcoming/past)
     - Search by customer name/email
     - Statistics cards (today, upcoming, completed, month)
     - Actions: View, Join Call, Cancel, Mark Complete

## Usage

### For Customers
1. Navigate to `book-consultation.html`
2. Select a date from the calendar
3. Choose an available time slot
4. Fill in contact information
5. Book the appointment
6. Receive confirmation with join link
7. Click join link at appointment time
8. Accept consent modal
9. Join video call

### For Staff (Admin Panel)
1. Login to admin panel
2. Click "📹 Consultations" in sidebar
3. View all appointments with filters
4. Use action buttons:
   - **👁️ View**: See full appointment details
   - **📹 Join**: Start video consultation (available on appointment day)
   - **✓**: Mark as completed
   - **✗**: Cancel appointment

### Joining a Video Call
1. Click join link from booking confirmation or admin panel
2. Accept GDPR/CCPA consent modal
3. Grant camera and microphone permissions
4. Wait for other participant to join
5. Use controls:
   - **🎤**: Toggle microphone
   - **📹**: Toggle camera
   - **💬**: Open chat panel
   - **📞**: End call

## Technical Details

### WebRTC Configuration
- **STUN Server**: Google public STUN (stun.l.google.com:19302)
- **Video Quality**: 1280x720 (HD)
- **Echo Cancellation**: Enabled
- **Peer-to-peer**: Direct connection between participants

### Socket.io Events
- `join-room`: Join video consultation room
- `user-joined`: Notification when participant joins
- `user-left`: Notification when participant leaves
- `offer`: WebRTC offer for peer connection
- `answer`: WebRTC answer for peer connection
- `ice-candidate`: ICE candidate exchange
- `toggle-media`: Media control updates (mute/unmute)
- `chat-message`: In-call chat messages

### Appointment Status Flow
1. **scheduled**: Initial status after booking
2. **completed**: Marked by admin after successful consultation
3. **cancelled**: Cancelled by admin or system
4. **no-show**: Customer didn't join (manual update)

## File Structure
```
backend/
├── signaling/
│   └── signaling-server.js      # WebRTC signaling server
├── routes/
│   └── appointments.js          # Appointments API
└── server.js                    # Updated with signaling & routes

frontend/
├── book-consultation.html       # Booking interface
├── video-consultation.html      # Video call UI
├── admin.html                   # Updated with consultations section
├── js/
│   ├── modules/
│   │   └── video-call.js        # WebRTC client module
│   ├── admin/
│   │   └── admin.js             # Updated with appointments functions
│   └── utils/
│       └── api.js               # Updated with appointments API methods
└── css/
    └── video-call.css           # Video UI styles
```

## Environment Variables
No environment variables required - all configuration is in code.

## Known Limitations
1. **In-Memory Storage**: Appointments stored in memory (use database for production)
2. **2-Person Limit**: Currently supports 1-on-1 consultations
3. **No Recording**: Video calls are not recorded
4. **No Mobile App**: Web-based only (responsive design)
5. **TURN Server**: May need TURN server for restrictive NATs

## Future Enhancements
1. Database integration for persistent appointments
2. Email/SMS notifications
3. Multi-party video calls
4. Screen sharing
5. Recording and playback
6. Calendar integration (Google Calendar, iCal)
7. Payment integration for paid consultations
8. Analytics dashboard for consultation metrics

## Testing
1. **Backend**: Start server with `npm start` in backend folder
2. **Appointments API**: Test with Postman or curl
3. **Video Call**: Open two browser windows to test peer connection
4. **Admin Panel**: Login and navigate to Consultations section

## Support
For issues or questions, contact the development team or check the README.md file.

---

**Implementation Date**: January 2025  
**Status**: ✅ Complete  
**Version**: 1.0.0
