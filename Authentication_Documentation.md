# Trippy India Authentication Documentation

## Base URL
```
http://your-domain.com/api
```

## 1. Registration (Signup) Flow

### Step 1: Send Registration OTP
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
    "customerId": "67ec1098565dac6513a95a08",
    "_id": "67ec1098565dac6513a95a08"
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

### Step 2: Verify Registration OTP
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
        "_id": "67ec1098565dac6513a95a08",
        "customerId": "C-1234",
        "phone": "7999817080",
        "status": "Active",
        "isVerified": true,
        "createdAt": "2024-03-20T10:00:00Z",
        "updatedAt": "2024-03-20T10:00:00Z"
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

## 2. Login Flow

### Step 1: Send Login OTP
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
    "customerId": "67ec1098565dac6513a95a08",
    "_id": "67ec1098565dac6513a95a08"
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

### Step 2: Verify Login OTP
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
        "_id": "67ec1098565dac6513a95a08",
        "customerId": "C-1234",
        "name": "John Doe",
        "phone": "7999817080",
        "location": "Mumbai",
        "avatar": "https://cloudinary.com/...",
        "status": "Active",
        "totalBookings": 5,
        "totalSpent": "₹5000",
        "lastBooking": "2024-03-20T10:00:00Z",
        "createdAt": "2024-03-15T08:00:00Z",
        "updatedAt": "2024-03-20T10:00:00Z"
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

## Frontend Implementation Example

### Registration Flow
```javascript
// 1. Send Registration OTP
const sendRegistrationOTP = async (phone) => {
    try {
        const response = await axios.post('/api/customers/send-otp', {
            phone: phone
        });
        
        // Store customerId for verification
        const customerId = response.data.customerId;
        return customerId;
    } catch (error) {
        console.error('Error sending OTP:', error.response?.data?.message || error.message);
        throw error;
    }
};

// 2. Verify Registration OTP
const verifyRegistrationOTP = async (customerId, otp) => {
    try {
        const response = await axios.post('/api/customers/verify-otp', {
            customerId: customerId,
            otp: otp
        });
        
        // Handle successful registration
        const customerData = response.data.data;
        return customerData;
    } catch (error) {
        console.error('Error verifying OTP:', error.response?.data?.message || error.message);
        throw error;
    }
};

// Usage Example for Registration
const handleRegistration = async () => {
    try {
        // 1. Send OTP
        const customerId = await sendRegistrationOTP('7999817080');
        
        // 2. Verify OTP (after user enters OTP)
        const customerData = await verifyRegistrationOTP(customerId, '123456');
        
        // 3. Handle successful registration
        console.log('Registration successful:', customerData);
    } catch (error) {
        // Handle errors
        console.error('Registration failed:', error);
    }
};
```

### Login Flow
```javascript
// 1. Send Login OTP
const sendLoginOTP = async (phone) => {
    try {
        const response = await axios.post('/api/customers/login/send-otp', {
            phone: phone
        });
        
        // Store customerId for verification
        const customerId = response.data.customerId;
        return customerId;
    } catch (error) {
        console.error('Error sending OTP:', error.response?.data?.message || error.message);
        throw error;
    }
};

// 2. Verify Login OTP
const verifyLoginOTP = async (customerId, otp) => {
    try {
        const response = await axios.post('/api/customers/login/verify-otp', {
            customerId: customerId,
            otp: otp
        });
        
        // Handle successful login
        const customerData = response.data.data;
        return customerData;
    } catch (error) {
        console.error('Error verifying OTP:', error.response?.data?.message || error.message);
        throw error;
    }
};

// Usage Example for Login
const handleLogin = async () => {
    try {
        // 1. Send OTP
        const customerId = await sendLoginOTP('7999817080');
        
        // 2. Verify OTP (after user enters OTP)
        const customerData = await verifyLoginOTP(customerId, '123456');
        
        // 3. Handle successful login
        console.log('Login successful:', customerData);
    } catch (error) {
        // Handle errors
        console.error('Login failed:', error);
    }
};
```

## Important Notes

1. **OTP Expiry:**
   - OTPs expire after 10 minutes
   - New OTP must be requested after expiry

2. **Customer ID:**
   - Use the `customerId` from send-otp response
   - This is the MongoDB `_id` of the customer
   - Required for verification step

3. **Message Central Integration:**
   - OTP verification is handled by Message Central
   - Verification ID is stored temporarily
   - No need to validate OTP locally

4. **Response Fields:**
   - All responses include `_id` (MongoDB ObjectId)
   - Success responses include complete customer data
   - Error responses include specific error messages

## Common Issues and Solutions

1. **OTP Not Received:**
   - Check phone number format
   - Verify Message Central API status
   - Request new OTP after 1 minute

2. **Verification Failed:**
   - Ensure correct customerId is used
   - Check if OTP is expired
   - Verify Message Central response

3. **Customer Not Found:**
   - Verify customerId is correct
   - Check if registration was completed
   - Ensure proper error handling

4. **Session Expired:**
   - Request new OTP
   - Clear stored customerId
   - Restart verification process 