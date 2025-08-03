# Trippy Backend

This is the backend for the Trippy booking system, built with Node.js, Express, and MongoDB. It supports booking management and Razorpay payment integration.

## Features
- Customer, package, and booking management
- Razorpay payment gateway integration
- RESTful API endpoints

## Setup Instructions

### 1. Clone the Repository
```bash
git clone <repo-url>
cd Trippy_Backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory with the following variables:
```
MONGODB_URI=your_mongodb_connection_string
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
PORT=5000
```

### 4. Start the Server
```bash
npm start
```

## Razorpay Integration
- The backend uses Razorpay for payment processing.
- Ensure you have a Razorpay account and API keys.
- Payments are verified and booking status is updated accordingly.

## API Endpoints

### Booking
- `POST /api/bookings/create` — Create a new booking
- `GET /api/bookings/:id` — Get booking by ID
- `PUT /api/bookings/:id` — Update a booking
- `DELETE /api/bookings/:id` — Delete a booking

### Payment
- `POST /api/payments/create-order` — Create a Razorpay order
- `POST /api/payments/verify` — Verify payment and update booking
- `GET /api/payments/booking/:bookingId` — Get payment details for a booking

## Example: Creating a Payment Order
Send a POST request to `/api/payments/create-order` with:
```json
{
  "amount": 10000, // in paise (e.g., 10000 = ₹100)
  "currency": "INR",
  "receipt": "receipt_123",
  "notes": { "bookingId": "BOOK-123" }
}
```

## Example: Verifying a Payment
Send a POST request to `/api/payments/verify` with:
```json
{
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "signature_xxx",
  "bookingId": "BOOK-123"
}
```

## License
MIT 