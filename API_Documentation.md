# Trippy India API Documentation

## Base URL
```
Production: https://api.trippyindia.com
Development: http://localhost:3000
```

## Authentication
- Admin routes require JWT token in Authorization header: `Bearer <token>`
- Customer routes require JWT token for protected endpoints
- Public routes don't require authentication

## Customer API Endpoints

### 1. Customer Registration Flow

#### 1.1 Send Registration OTP
```http
POST /customers/send-otp
```

**Request Body:**
```json
{
    "phone": "7999817080"
}
```

**Success Response (200):**
```json
{
    "success": true,
    "message": "OTP sent successfully",
    "customerId": "67ec1098565dac6513a95a08"
}
```

**Error Responses:**
```json
// Phone already registered (400)
{
    "success": false,
    "message": "Phone number already registered"
}

// OTP sending failed (500)
{
    "success": false,
    "message": "Failed to send OTP",
    "error": "Error details from Message Central"
}
```

#### 1.2 Verify OTP and Complete Registration
```http
POST /customers/verify-otp
```

**Request Body:**
```json
{
    "customerId": "67ec1098565dac6513a95a08",
    "otp": "123456"
}
```

**Success Response (200):**
```json
{
    "success": true,
    "message": "Registration successful. Please complete your profile.",
    "data": {
        "customerId": "C-1234",
        "phone": "7999817080",
        "status": "Active",
        "isVerified": true
    }
}
```

**Error Responses:**
```json
// Customer not found (404)
{
    "success": false,
    "message": "Customer not found"
}

// Verification expired (400)
{
    "success": false,
    "message": "Verification session expired. Please request a new OTP."
}

// OTP expired (400)
{
    "success": false,
    "message": "OTP has expired"
}
```

### 2. Customer Login Flow

#### 2.1 Send Login OTP
```http
POST /customers/login/send-otp
```

**Request Body:**
```json
{
    "phone": "7999817080"
}
```

**Success Response (200):**
```json
{
    "success": true,
    "message": "OTP sent successfully",
    "customerId": "67ec1098565dac6513a95a08"
}
```

**Error Responses:**
```json
// Customer not found (404)
{
    "success": false,
    "message": "Customer not found. Please register first."
}

// OTP sending failed (500)
{
    "success": false,
    "message": "Failed to send OTP",
    "error": "Error details from Message Central"
}
```

#### 2.2 Verify Login OTP
```http
POST /customers/login/verify-otp
```

**Request Body:**
```json
{
    "customerId": "67ec1098565dac6513a95a08",
    "otp": "123456"
}
```

**Success Response (200):**
```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "customerId": "C-1234",
        "name": "John Doe",
        "phone": "7999817080",
        "status": "Active"
    }
}
```

**Error Responses:**
```json
// Invalid OTP (400)
{
    "success": false,
    "message": "Invalid OTP"
}

// OTP expired (400)
{
    "success": false,
    "message": "OTP has expired"
}
```

### 3. Customer Profile Management

#### 3.1 Get Customer Profile
```http
GET /customers/profile/:id
```

**Success Response (200):**
```json
{
    "success": true,
    "data": {
        "customerId": "C-1234",
        "name": "John Doe",
        "phone": "7999817080",
        "location": "Mumbai",
        "avatar": "https://cloudinary.com/...",
        "status": "Active",
        "totalBookings": 5,
        "totalSpent": "₹5000",
        "lastBooking": "2024-03-20T10:00:00Z",
        "createdAt": "2024-03-15T08:00:00Z"
    }
}
```

#### 3.2 Update Customer Profile
```http
PUT /customers/profile/:id
```

**Request Body (multipart/form-data):**
```
name: John Doe
location: Mumbai
notes: Regular customer
tags: ["VIP", "Family"]
avatar: [file]
```

**Success Response (200):**
```json
{
    "success": true,
    "message": "Profile updated successfully",
    "data": {
        "customerId": "C-1234",
        "name": "John Doe",
        "phone": "7999817080",
        "location": "Mumbai",
        "avatar": "https://cloudinary.com/...",
        "notes": "Regular customer",
        "tags": ["VIP", "Family"]
    }
}
```

### 4. Admin Routes

#### 4.1 Get All Customers
```http
GET /customers
Headers: 
Authorization: Bearer <admin_token>
```

**Success Response (200):**
```json
{
    "success": true,
    "data": [
        {
            "customerId": "C-1234",
            "name": "John Doe",
            "phone": "7999817080",
            "location": "Mumbai",
            "status": "Active",
            "totalBookings": 5,
            "totalSpent": "₹5000"
        }
    ]
}
```

#### 4.2 Create Customer (Admin)
```http
POST /customers
Headers:
Authorization: Bearer <admin_token>
Content-Type: multipart/form-data
```

**Request Body:**
```
name: John Doe
phone: 7999817080
location: Mumbai
notes: VIP Customer
tags: ["VIP"]
status: Active
avatar: [file]
```

**Success Response (201):**
```json
{
    "success": true,
    "message": "Customer registered successfully by admin",
    "data": {
        "customerId": "C-1234",
        "name": "John Doe",
        "phone": "7999817080",
        "location": "Mumbai",
        "avatar": "https://cloudinary.com/...",
        "status": "Active",
        "isVerified": true
    }
}
```

## Admin Panel API Integration

### 1. Authentication

#### Admin Login
```http
POST /api/admin/login
Content-Type: application/json

Request Body:
{
    "email": "string",
    "password": "string"
}

Response:
{
    "success": true,
    "token": "jwt_token",
    "admin": {
        "id": "string",
        "name": "string",
        "role": "string"
    }
}
```

### 2. Package Management

#### Create Package
```http
POST /api/admin/packages
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
    "name": "string",
    "description": "string",
    "duration": number,
    "price": number,
    "inclusions": ["string"],
    "itinerary": [{
        "day": number,
        "description": "string",
        "activities": ["string"]
    }]
}

Response:
{
    "success": true,
    "package": {
        "id": "string",
        "name": "string",
        "status": "ACTIVE"
    }
}
```

#### Update Package
```http
PUT /api/admin/packages/:id
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
    "name": "string",
    "description": "string",
    "price": number
}

Response:
{
    "success": true,
    "package": {
        "id": "string",
        "name": "string",
        "updatedAt": "string"
    }
}
```

### 3. Booking Management

#### Get All Bookings
```http
GET /api/admin/bookings
Authorization: Bearer <token>
Query Parameters:
- status (optional): "PENDING" | "CONFIRMED" | "CANCELLED"
- startDate (optional): "YYYY-MM-DD"
- endDate (optional): "YYYY-MM-DD"

Response:
{
    "success": true,
    "totalCount": number,
    "bookings": [{
        "id": "string",
        "customerDetails": {...},
        "packageDetails": {...},
        "status": "string",
        "amount": number,
        "createdAt": "string"
    }]
}
```

#### Update Booking Status
```http
PATCH /api/admin/bookings/:id/status
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
    "status": "CONFIRMED" | "CANCELLED",
    "remarks": "string"
}

Response:
{
    "success": true,
    "booking": {
        "id": "string",
        "status": "string",
        "updatedAt": "string"
    }
}
```

## Important Notes

1. **OTP Flow:**
   - OTPs expire after 10 minutes
   - Message Central handles OTP verification
   - Verification ID is stored temporarily

2. **File Upload:**
   - Avatar images are uploaded to Cloudinary
   - Supported formats: JPG, PNG, JPEG
   - Max file size: 5MB

3. **Customer ID Format:**
   - Format: `C-XXXX` (where X is a random digit)
   - Example: `C-1234`

4. **Status Values:**
   - `Active`: Verified and active customer
   - `Pending`: Registered but not verified
   - `Inactive`: Temporarily disabled

5. **Error Handling:**
   - All endpoints return appropriate HTTP status codes
   - Error responses include success: false and error message
   - Validation errors return 400 status code
   - Not found errors return 404 status code
   - Server errors return 500 status code

6. **Data Validation:**
   - Phone numbers must be unique
   - Customer IDs must be unique
   - Required fields are validated before processing

## Frontend Implementation Tips

1. **OTP Handling:**
   - Store customerId from send-otp response
   - Use this customerId for verify-otp request
   - Show appropriate error messages for OTP expiry

2. **File Upload:**
   - Use FormData for multipart/form-data requests
   - Show upload progress indicator
   - Handle file size and format validation

3. **Error Handling:**
   - Display user-friendly error messages
   - Implement retry logic for failed requests
   - Handle network errors gracefully

4. **State Management:**
   - Store customer data after successful login
   - Clear sensitive data on logout
   - Handle token storage for admin routes

5. **UI/UX Considerations:**
   - Show loading states during API calls
   - Implement proper form validation
   - Provide clear feedback for user actions 

## Error Handling

All endpoints follow a consistent error response format:
```json
{
    "success": false,
    "error": {
        "code": "string",
        "message": "string",
        "details": {} // Optional additional error details
    }
}
```

Common HTTP Status Codes:
- 200: Success
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

## Rate Limiting
- API requests are limited to 100 requests per minute per IP
- Admin endpoints are limited to 300 requests per minute per IP