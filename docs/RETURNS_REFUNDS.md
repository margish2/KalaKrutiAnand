# Returns and Refunds Workflow Documentation

## Overview

The Returns and Refunds system provides a complete workflow for handling product returns, RMA (Return Merchandise Authorization) requests, and refund processing for the KalaKruti Anand e-commerce platform.

## Features

- **30-Day Return Window**: Customers can return items within 30 days of delivery
- **RMA System**: Automated Return Merchandise Authorization number generation
- **Multi-Step Workflow**: Request → Approval → Shipping → Receipt → Refund
- **Photo Upload**: Customers can upload images showing defects or damage
- **Multiple Refund Methods**: Original payment, bank transfer, or store credit (with 10% bonus)
- **Admin Management**: Complete admin panel for managing return requests
- **Status Tracking**: Real-time timeline tracking for customers
- **Payment Gateway Integration**: Support for Razorpay, Stripe, PayPal, and Paytm refunds

## Architecture

### Backend Components

#### API Routes (`backend/routes/returns.js`)

**Endpoints:**

- `GET /api/returns` - Get all return requests (with filters)
- `GET /api/returns/:id` - Get specific return request
- `POST /api/returns` - Create new return request
- `PATCH /api/returns/:id/status` - Update return status (admin)
- `POST /api/returns/:id/refund` - Process refund (admin)
- `GET /api/returns/user/:userId` - Get user's returns
- `GET /api/returns/order/:orderId` - Get returns for an order
- `DELETE /api/returns/:id` - Cancel pending return request
- `GET /api/returns/stats/summary` - Get return statistics (admin)

**Status Flow:**

```
pending → approved → shipped (customer ships item) → received → refunded
        → rejected (end)
        → cancelled (customer cancels)
```

#### Database Schema (`backend/database/returns_schema.sql`)

**Tables:**

1. **returns** - Main return requests table
   - RMA number, order info, status, refund details
   - Tracking number, admin notes
   - Timestamps for all status changes

2. **return_items** - Items being returned
   - Product details, quantities, prices

3. **return_timeline** - Status history
   - All status changes with timestamps
   - Actions taken by customer vs admin

4. **return_photos** - Evidence photos
   - URLs to uploaded photos
   - Captions and metadata

5. **return_bank_details** - Bank info for refunds
   - Account holder name, number, IFSC, bank name

#### Payment Integration (`backend/utils/payment-refunds.js`)

Supports refund processing through:

- **Razorpay** (Indian market)
- **Stripe** (International)
- **PayPal** (International)
- **Paytm** (Indian wallet/UPI)
- **Mock** (Development/testing)

### Frontend Components

#### Customer Pages

**Return Request Form** (`frontend/pages/return-request.html`)

- Order item selection with quantity controls
- Return reason dropdown (9 predefined reasons)
- Photo upload (up to 5 images)
- Refund method selection (3 options)
- Bank details form (conditional)
- Terms acceptance checkbox

**My Returns Page** (`frontend/pages/my-returns.html`)

- List of all return requests
- Status filtering
- Details modal with timeline
- Cancellation option for pending returns

**Return Policy Page** (`frontend/pages/return-policy.html`)

- 30-day return window explanation
- Eligible and non-eligible items
- Step-by-step return process
- Refund methods comparison
- Shipping cost policies
- Processing timelines
- Contact information

#### Admin Panel

**Returns Management Section** (`frontend/admin.html` + `frontend/js/admin-returns.js`)

- Statistics dashboard (total returns, pending, approved, refunded amount)
- Filterable returns table (by status and reason)
- Quick approve/reject actions
- Detailed return view modal
- Status update form with tracking number
- Refund processing interface

## User Workflows

### Customer Return Process

1. **Initiate Return** (Day 1)
   - Navigate to My Orders
   - Select order to return
   - Click "Request Return"

2. **Fill Return Form**
   - Select items and quantities
   - Choose return reason
   - Upload photos (optional)
   - Select refund method
   - Provide bank details (if applicable)
   - Accept terms and submit

3. **Receive RMA Number**
   - Get confirmation with unique RMA number
   - Receive email confirmation

4. **Track Return Status**
   - View status on My Returns page
   - Check timeline for updates
   - Receive notifications for status changes

5. **Ship Item** (After approval)
   - Pack item securely
   - Include RMA number on package
   - Ship to provided address

6. **Receive Refund** (5-7 business days after receipt)
   - Refund processed after inspection
   - Credited to chosen method

### Admin Management Process

1. **Review New Requests**
   - Check pending returns in admin panel
   - View request details and photos
   - Verify eligibility

2. **Approve or Reject**
   - Quick approve for valid requests
   - Reject with reason for invalid ones
   - Add admin notes

3. **Provide Return Label** (Optional)
   - Generate shipping label
   - Update status to "shipped"
   - Add tracking number

4. **Mark as Received**
   - Update status when item arrives
   - Inspect item condition
   - Add notes about inspection

5. **Process Refund**
   - Open refund modal
   - Verify refund amount
   - Process through payment gateway
   - Enter transaction ID
   - Update status to "refunded"

## Return Reasons

1. **defective** - Defective Product
2. **wrong_item** - Wrong Item Received
3. **not_as_described** - Not as Described
4. **damaged** - Damaged in Shipping
5. **size_issue** - Size Issue
6. **quality_issue** - Quality Issue
7. **changed_mind** - Changed Mind
8. **late_delivery** - Late Delivery
9. **other** - Other

## Refund Methods

### 1. Original Payment Method

- Default option
- No additional fields required
- Processing: 5-7 business days
- Refund goes back to card/wallet used for payment

### 2. Bank Account Transfer

- Requires bank details (account number, IFSC, etc.)
- Processing: 3-5 business days
- Direct transfer to customer's account

### 3. Store Credit (Recommended)

- 10% bonus credit
- Instant processing
- Can be used for future purchases
- No expiration

## Localization

Returns module is fully localized in 6 languages:

- English (en)
- Hindi (hi)
- Gujarati (gu)
- Spanish (es)
- French (fr)
- German (de)

All UI text, status messages, and error messages are translated.

## API Integration Examples

### Create Return Request

```javascript
POST /api/returns
Content-Type: application/json

{
  "orderId": "ORD-123456",
  "userId": "USER-001",
  "items": [
    {
      "productId": "PROD-001",
      "productName": "Banarasi Silk Saree",
      "quantity": 1,
      "price": 2500.00,
      "size": "Free Size",
      "color": "Red"
    }
  ],
  "reason": "defective",
  "comments": "The saree has a tear in the fabric",
  "refundMethod": "original_payment"
}
```

### Update Return Status

```javascript
PATCH /api/returns/1/status
Content-Type: application/json

{
  "status": "approved",
  "adminNotes": "Return approved. Please ship the item back.",
  "trackingNumber": "TRACK123456" // optional
}
```

### Process Refund

```javascript
POST /api/returns/1/refund
Content-Type: application/json

{
  "refundAmount": 2500.00,
  "transactionId": "TXN-REFUND-123"
}
```

## Testing

### Test Return Requests

The database schema includes sample data for testing:

- 3 sample returns with different statuses
- Sample return items
- Timeline entries

### Test Scenarios

1. **Happy Path**
   - Create return → Approve → Ship → Receive → Refund

2. **Rejection Path**
   - Create return → Reject (with reason)

3. **Cancellation Path**
   - Create return → Cancel (by customer)

4. **Different Refund Methods**
   - Test original payment, bank transfer, store credit

5. **Photo Upload**
   - Upload multiple photos
   - Remove photos
   - View in admin panel

## Configuration

### Environment Variables

```env
# Payment Gateway Keys (Add to .env)
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret

STRIPE_SECRET_KEY=your_stripe_secret

PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_secret

PAYTM_MERCHANT_ID=your_paytm_merchant_id
PAYTM_MERCHANT_KEY=your_paytm_key

# Email & SMS Notifications
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

ADMIN_EMAIL=admin@kalakrutianand.com
```

### Return Policy Settings

These can be configured in `backend/routes/returns.js`:

- `RETURN_WINDOW_DAYS`: 30 (default)
- `MAX_PHOTOS`: 5 (default)
- `RESTOCKING_FEE`: 0 (default, can be percentage)

## Notification System

### Email & SMS Notifications (`backend/utils/notifications/return-notifications.js`)

The system automatically sends notifications at key points in the return workflow:

#### Customer Notifications

1. **Return Request Submitted**
   - Email: Confirmation with RMA number, return details
   - SMS: Quick confirmation with RMA number
   - Sent immediately after submission

2. **Return Approved**
   - Email: Approval notification with next steps, shipping instructions
   - SMS: Approval confirmation
   - Sent when admin approves request

3. **Return Rejected**
   - Email: Rejection notice with reason
   - SMS: Brief rejection notice
   - Sent when admin rejects request

4. **Return Shipped**
   - Email: Shipment confirmation with tracking number
   - SMS: Tracking number and estimated delivery
   - Sent when tracking number is added

5. **Return Received**
   - Email: Receipt confirmation, refund processing timeline
   - SMS: Brief receipt confirmation
   - Sent when admin marks as received

6. **Refund Processed**
   - Email: Refund confirmation with amount and transaction ID
   - SMS: Refund amount and expected credit timeline
   - Sent when refund is completed

#### Admin Notifications

- **New Return Request**: Email alert to admin team with request details
- **High-Value Returns**: Special alerts for returns over threshold
- **Photos Uploaded**: Notification when customer uploads evidence photos

### Email Templates

All emails include:

- Professional KalaKruti Anand branding
- Clear RMA number and order references
- Status-specific information and next steps
- Links to track returns online
- Contact information for support

### SMS Messages

SMS notifications are concise and include:

- RMA number
- Current status
- Key information (tracking, amount, timeline)
- Character limit: 160 characters

### Configuration

**SMTP Email Setup (Gmail example):**

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password  # Not regular password!
```

**Twilio SMS Setup:**

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890  # Your Twilio number
```

**Important**: For Gmail, you need to:

1. Enable 2-factor authentication
2. Generate an app-specific password
3. Use the app password in SMTP_PASS

### Testing Notifications

In development mode (without SMTP/Twilio configured):

- Emails are logged to console instead of sent
- SMS messages are logged to console instead of sent
- This allows testing without actual service credentials

### Notification Failure Handling

- Notifications are sent asynchronously (don't block API response)
- Failures are logged but don't stop the return process
- Customers can still track status on the website
- Retry logic for temporary failures (network issues, etc.)

## Security Considerations

1. **Authentication Required**: All endpoints should be protected with authentication
2. **Authorization**: Only admins can update status and process refunds
3. **Input Validation**: All inputs are validated before processing
4. **SQL Injection Prevention**: Use parameterized queries
5. **Photo Upload**: Validate file types and sizes, scan for malware
6. **Refund Verification**: Verify refund eligibility before processing

## Future Enhancements

1. **Automated Return Labels**: Integration with shipping providers (Delhivery, BlueDart, etc.)
2. **Return Tracking**: Real-time integration with courier APIs
3. **Analytics Dashboard**: Return rate analysis, reason trends, cost analysis
4. **Partial Returns**: Support for returning some items from an order
5. **Exchange Support**: Allow exchanges instead of refunds
6. **Restocking Fee**: Configurable restocking fees for certain return reasons
7. **Photo Analysis**: AI-based damage detection from uploaded photos
8. **Quality Inspection**: QR code scanning for warehouse inspection workflow
9. **Return Prediction**: ML model to predict return likelihood at purchase time
10. **International Returns**: Support for cross-border return logistics

## Troubleshooting

### Common Issues

**Issue**: Return request not appearing in admin panel

- **Solution**: Check database connection, verify API endpoint, check filters

**Issue**: Refund processing fails

- **Solution**: Verify payment gateway credentials, check transaction ID, ensure sufficient balance

**Issue**: Photos not uploading

- **Solution**: Check file size limits, verify MIME types, ensure server has write permissions

**Issue**: Status not updating

- **Solution**: Check validation rules, verify status flow, ensure admin permissions

## Support

For issues or questions:

- Email: returns@kalakrutianand.com
- Phone: +91 123 456 7890
- Hours: Monday - Saturday, 10:00 AM - 6:00 PM IST

---

**Last Updated**: January 17, 2026  
**Version**: 1.0.0  
**Author**: KalaKruti Anand Development Team
