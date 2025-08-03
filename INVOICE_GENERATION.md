# Invoice Generation System - Trippy India

This document outlines the invoice generation system for Trippy India's booking platform. The system automatically generates PDF invoices for confirmed and paid bookings, storing them in Cloudinary for easy access.

## Features

- Automatic invoice generation upon booking confirmation and payment
- Manual invoice generation capability
- PDF format with professional layout
- Cloudinary storage for secure and reliable access
- Detailed booking, customer, and payment information included

## API Endpoints

### 1. Generate Invoice
```http
GET /api/invoices/:bookingId
```

Generates a new invoice for the specified booking.

**Response:**
```json
{
  "success": true,
  "message": "Invoice generated successfully",
  "data": {
    "invoiceUrl": "https://res.cloudinary.com/dwy4ywisc/raw/upload/v1/trippy-invoices/invoice-BOOK-123.pdf",
    "bookingId": "BOOK-123"
  }
}
```

### 2. Get Invoice URL
```http
GET /api/invoices/url/:bookingId
```

Retrieves the existing invoice URL for a booking.

**Response:**
```json
{
  "success": true,
  "data": {
    "invoiceUrl": "https://res.cloudinary.com/dwy4ywisc/raw/upload/v1/trippy-invoices/invoice-BOOK-123.pdf",
    "bookingId": "BOOK-123"
  }
}
```

## Invoice Content

The generated invoice includes:

1. **Header**
   - Company Name: Trippy India
   - Tagline: Your Adventure Partner

2. **Booking Details**
   - Booking ID
   - Booking Date
   - Travel Date
   - Amount
   - Advance Paid
   - Number of Participants
   - Booked By

3. **Package Details** (if available)
   - Package Name
   - Location
   - Duration

4. **Customer Details**
   - Name
   - Phone
   - Email (if available)
   - Location (if available)

5. **Payment Details**
   - Payment ID
   - Payment Method
   - Payment Date

6. **Footer**
   - Thank you message
   - Contact information

## Automatic Generation

Invoices are automatically generated when:
1. A booking's status changes to "Confirmed"
2. The payment status is "Paid"

## Manual Generation

You can manually generate an invoice using the `/api/invoices/:bookingId` endpoint. This is useful for:
- Regenerating lost invoices
- Creating invoices for historical bookings
- Testing the invoice generation system

## Error Handling

The system handles various error cases:

1. **Booking Not Found**
```json
{
  "success": false,
  "message": "Booking not found"
}
```

2. **Invalid Booking Status**
```json
{
  "success": false,
  "message": "Invoice can only be generated for confirmed and paid bookings"
}
```

3. **Invoice Not Generated**
```json
{
  "success": false,
  "message": "Invoice not generated yet"
}
```

## Technical Details

### Dependencies
- `pdfkit`: For PDF generation
- `cloudinary`: For file storage
- `fs`: For temporary file handling
- `path`: For file path management

### File Structure
```
├── controllers/
│   └── invoiceController.js    # Invoice generation logic
├── routes/
│   └── invoiceRoutes.js        # Invoice API routes
├── models/
│   └── Booking.js             # Booking model with invoice URL field
└── config/
    └── cloudinary.js          # Cloudinary configuration
```

### Cloudinary Configuration
- Folder: `trippy-invoices`
- Resource Type: `raw`
- Format: `pdf`
- Public ID Format: `invoice-{bookingId}`

## Usage Examples

### 1. Generate Invoice
```javascript
// Using fetch
const response = await fetch('/api/invoices/BOOK-123');
const data = await response.json();
console.log(data.invoiceUrl);
```

### 2. Get Invoice URL
```javascript
// Using fetch
const response = await fetch('/api/invoices/url/BOOK-123');
const data = await response.json();
console.log(data.invoiceUrl);
```

## Best Practices

1. **Error Handling**
   - Always check for successful response
   - Handle missing invoices gracefully
   - Implement retry logic for failed generations

2. **Performance**
   - Cache invoice URLs when possible
   - Generate invoices asynchronously
   - Clean up temporary files promptly

3. **Security**
   - Validate booking ownership
   - Secure Cloudinary credentials
   - Implement rate limiting

## Troubleshooting

Common issues and solutions:

1. **Invoice Not Generating**
   - Check booking status and payment status
   - Verify Cloudinary credentials
   - Check server logs for errors

2. **PDF Generation Fails**
   - Ensure temp directory exists
   - Check file permissions
   - Verify PDFKit installation

3. **Cloudinary Upload Fails**
   - Check internet connection
   - Verify Cloudinary configuration
   - Check file size limits

## Support

For issues or questions:
- Email: support@trippyindia.com
- Create an issue in the repository
- Contact the development team 