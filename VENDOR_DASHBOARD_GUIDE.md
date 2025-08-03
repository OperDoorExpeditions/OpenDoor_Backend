# 🏢 Vendor Dashboard System Guide

This guide explains the complete vendor dashboard system with B2B rates, booking management, real-time notifications, and payment requests.

## 🚀 **System Overview**

The vendor dashboard provides vendors with:
- 📊 **Analytics Dashboard** - Overview of packages, bookings, and revenue
- 💰 **B2B Rate Management** - Set custom rates for business clients
- 📅 **Batch Date Management** - Add custom dates for packages
- 📋 **Booking System** - Book packages for customers
- 💸 **Payment Requests** - Request payments from admin
- 🔔 **Real-time Notifications** - Live updates for all activities

## 🔐 **Authentication**

### Vendor Registration
```http
POST /api/vendors/register
Content-Type: application/json

{
  "name": "Vendor Name",
  "email": "vendor@example.com",
  "phone": "9876543210",
  "company": "Travel Company",
  "address": "Mumbai, Maharashtra",
  "password": "securepassword"
}
```

### Vendor Login
```http
POST /api/vendors/login
Content-Type: application/json

{
  "email": "vendor@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "vendor": {
    "_id": "vendor_id",
    "name": "Vendor Name",
    "email": "vendor@example.com",
    "company": "Travel Company"
  }
}
```

## 📊 **Dashboard APIs**

### Get Dashboard Data
```http
GET /api/vendors/dashboard
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "analytics": {
      "totalPackages": 5,
      "totalBookings": 12,
      "totalRevenue": 150000,
      "activeBookings": 8
    },
    "packages": [...],
    "recentBookings": [...],
    "notifications": [...]
  }
}
```

### Get My Packages
```http
GET /api/vendors/packages
Authorization: Bearer <token>
```

## 💰 **B2B Rate Management**

### Update B2B Rates
```http
PUT /api/vendors/packages/:packageId/b2b-rates
Authorization: Bearer <token>
Content-Type: application/json

{
  "b2bRates": {
    "basePrice": 6000,
    "commission": 10,
    "finalPrice": 5400
  },
  "batchDates": [
    {
      "startDate": "2024-01-15",
      "endDate": "2024-01-18",
      "price": "5400",
      "seatsAvailable": 10,
      "availability": true
    }
  ]
}
```

### Add Custom Batch Date
```http
POST /api/vendors/packages/:packageId/batch-dates
Authorization: Bearer <token>
Content-Type: application/json

{
  "startDate": "2024-03-01",
  "endDate": "2024-03-04",
  "price": "5800",
  "seatsAvailable": 12
}
```

## 📋 **Booking System**

### Book Package
```http
POST /api/vendors/book-package
Authorization: Bearer <token>
Content-Type: application/json

{
  "packageId": "package_id",
  "customerDetails": {
    "name": "Customer Name",
    "email": "customer@example.com",
    "phone": "9876543211"
  },
  "participants": 2,
  "batchDateId": "batch_date_id",
  "totalAmount": 10800,
  "advancePayment": 3000
}
```

### Get My Bookings
```http
GET /api/vendors/bookings
Authorization: Bearer <token>
```

## 💸 **Payment Request System**

### Request Payment (Vendor to Admin)
```http
POST /api/vendors/payment-request
Authorization: Bearer <token>
Content-Type: application/json

{
  "bookingId": "booking_id",
  "amount": 5000,
  "reason": "Advance payment for booking"
}
```

### Get Payment Requests (Admin)
```http
GET /api/admin/payment-requests
Authorization: Bearer <admin_token>
```

### Process Payment Request (Admin)
```http
PUT /api/admin/payment-requests/:requestId/process
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "approved",
  "adminNotes": "Payment approved",
  "paymentMethod": "bank_transfer",
  "transactionId": "TXN123456"
}
```

### Request Payment from Vendor (Admin to Vendor)
```http
POST /api/admin/payment-requests/send-to-vendor
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "vendorId": "vendor_id",
  "bookingId": "booking_id",
  "amount": 3000,
  "reason": "Commission payment"
}
```

## 🔔 **Notification System**

### Get Notifications
```http
GET /api/vendors/notifications
Authorization: Bearer <token>
```

### Mark Notification as Read
```http
PUT /api/vendors/notifications/:notificationId/read
Authorization: Bearer <token>
```

## 📊 **Admin Analytics**

### Get All Vendors with Analytics
```http
GET /api/admin/vendors/analytics
Authorization: Bearer <admin_token>
```

### Get Specific Vendor Analytics
```http
GET /api/admin/vendors/:vendorId/analytics
Authorization: Bearer <admin_token>
```

## 🔄 **Real-time Features**

### Socket.io Events

**Vendor Events:**
- `notification` - Receive real-time notifications
- `payment_request_processed` - Payment request status updates
- `booking_confirmed` - Booking confirmation updates

**Admin Events:**
- `vendor_booking` - New vendor booking notifications
- `payment_request` - New payment request notifications

### Socket Connection
```javascript
// Vendor connection
socket.emit('join', { userId: vendorId, type: 'vendor' });

// Admin connection
socket.emit('join', { userId: adminId, type: 'admin' });
```

## 📋 **Data Models**

### PaymentRequest Model
```javascript
{
  vendor: ObjectId,
  booking: ObjectId,
  amount: Number,
  reason: String,
  status: ['pending', 'approved', 'rejected', 'paid'],
  type: ['vendor_to_admin', 'admin_to_vendor'],
  adminNotes: String,
  paymentMethod: String,
  transactionId: String,
  processedAt: Date,
  processedBy: ObjectId
}
```

### Notification Model
```javascript
{
  recipient: ObjectId,
  recipientType: String,
  type: String,
  title: String,
  message: String,
  data: Object,
  isRead: Boolean
}
```

## 🧪 **Testing**

Run the comprehensive test script:
```bash
node test-vendor-dashboard.js
```

This will test:
1. ✅ Vendor registration and login
2. ✅ Dashboard data fetching
3. ✅ Package creation and management
4. ✅ B2B rate updates
5. ✅ Batch date addition
6. ✅ Package booking
7. ✅ Payment requests
8. ✅ Notifications

## 🔧 **Usage Examples**

### JavaScript/Fetch Examples

#### Vendor Login
```javascript
const loginVendor = async () => {
  const response = await fetch('/api/vendors/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'vendor@example.com',
      password: 'password'
    })
  });
  const data = await response.json();
  return data.token;
};
```

#### Update B2B Rates
```javascript
const updateB2BRates = async (packageId, rates) => {
  const response = await fetch(`/api/vendors/packages/${packageId}/b2b-rates`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(rates)
  });
  return response.json();
};
```

#### Book Package
```javascript
const bookPackage = async (packageData) => {
  const response = await fetch('/api/vendors/book-package', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(packageData)
  });
  return response.json();
};
```

## ⚠️ **Important Notes**

1. **Authentication**: All protected routes require valid JWT token
2. **Real-time Updates**: Socket.io provides live notifications
3. **Payment Tracking**: All payment requests are tracked with status
4. **Analytics**: Real-time analytics for packages and bookings
5. **Error Handling**: Comprehensive error messages for all operations

## 🚀 **Features Summary**

- ✅ **Vendor Authentication** - Secure login/registration
- ✅ **Dashboard Analytics** - Real-time overview
- ✅ **B2B Rate Management** - Custom pricing
- ✅ **Batch Date Management** - Flexible scheduling
- ✅ **Booking System** - Direct package booking
- ✅ **Payment Requests** - Bidirectional payment system
- ✅ **Real-time Notifications** - Live updates
- ✅ **Admin Management** - Complete vendor oversight
- ✅ **Analytics & Reporting** - Detailed insights

This system provides a complete vendor management solution with real-time capabilities and comprehensive analytics! 🎉 