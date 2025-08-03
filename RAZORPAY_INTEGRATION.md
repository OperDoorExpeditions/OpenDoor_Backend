# Razorpay Integration Guide for Frontend

## Setup Instructions

1. **Add Razorpay Script**
   Add the Razorpay script to your HTML file (preferably in the `<head>` section):
   ```html
   <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
   ```

2. **Environment Variables**
   Create a `.env` file in your frontend project root:
   ```
   VITE_RAZORPAY_KEY_ID=your_key_id_here
   VITE_API_URL=https://trippy-backend-qequ.onrender.com/api
   ```

## Integration Code

### 1. Payment Service
Create a new file `services/paymentService.js`:

```javascript
const API_URL = import.meta.env.VITE_API_URL;

export const createOrder = async (bookingId, amount) => {
  try {
    const response = await fetch(`${API_URL}/payments/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ bookingId, amount })
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

export const verifyPayment = async (response, bookingId) => {
  try {
    const result = await fetch(`${API_URL}/payments/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
        bookingId: bookingId
      })
    });
    const data = await result.json();
    return data;
  } catch (error) {
    console.error('Error verifying payment:', error);
    throw error;
  }
};

export const getPaymentDetails = async (bookingId) => {
  try {
    const response = await fetch(`${API_URL}/payments/booking/${bookingId}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting payment details:', error);
    throw error;
  }
};
```

### 2. Payment Component
Create a new component `components/PaymentButton.jsx`:

```jsx
import { useState } from 'react';
import { createOrder, verifyPayment } from '../services/paymentService';

const PaymentButton = ({ bookingId, amount, customerDetails }) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    try {
      setLoading(true);
      
      // Create order
      const orderData = await createOrder(bookingId, amount);
      
      // Configure Razorpay options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.data.amount,
        currency: orderData.data.currency,
        order_id: orderData.data.orderId,
        name: 'Trippy India',
        description: 'Payment for Booking',
        handler: async function (response) {
          try {
            // Verify payment
            const verificationResult = await verifyPayment(response, bookingId);
            if (verificationResult.success) {
              alert('Payment successful!');
              // Handle successful payment (e.g., redirect to success page)
            } else {
              alert('Payment verification failed!');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            alert('Error verifying payment. Please contact support.');
          }
        },
        prefill: {
          name: customerDetails.name,
          email: customerDetails.email,
          contact: customerDetails.phone
        },
        theme: {
          color: '#3399cc'
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      // Initialize Razorpay
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Payment initiation error:', error);
      alert('Error initiating payment. Please try again.');
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handlePayment} 
      disabled={loading}
      className="payment-button"
    >
      {loading ? 'Processing...' : 'Pay Now'}
    </button>
  );
};

export default PaymentButton;
```

### 3. Usage Example
Use the PaymentButton component in your booking page:

```jsx
import PaymentButton from '../components/PaymentButton';

const BookingPage = () => {
  const bookingDetails = {
    bookingId: 'BOOK-123456',
    amount: 1000,
    customerDetails: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '9999999999'
    }
  };

  return (
    <div className="booking-page">
      <h1>Complete Your Booking</h1>
      <div className="booking-details">
        <p>Booking ID: {bookingDetails.bookingId}</p>
        <p>Amount: ₹{bookingDetails.amount}</p>
      </div>
      <PaymentButton 
        bookingId={bookingDetails.bookingId}
        amount={bookingDetails.amount}
        customerDetails={bookingDetails.customerDetails}
      />
    </div>
  );
};
```

## Testing

### Test Card Details
For testing in development mode, use these test card details:
- Card Number: 4111 1111 1111 1111
- Expiry: Any future date
- CVV: Any 3 digits
- OTP: 1234

### Test Mode vs Live Mode
- Use test mode keys (starting with `rzp_test_`) for development
- Use live mode keys (starting with `rzp_live_`) for production

## Error Handling

Common error scenarios and how to handle them:

1. **Payment Failed**
```javascript
options.handler = async function (response) {
  try {
    const verificationResult = await verifyPayment(response, bookingId);
    if (verificationResult.success) {
      // Handle success
    } else {
      // Handle verification failure
      alert('Payment verification failed. Please contact support.');
    }
  } catch (error) {
    // Handle error
    console.error('Payment error:', error);
    alert('Payment failed. Please try again.');
  }
};
```

2. **Network Error**
```javascript
const handlePayment = async () => {
  try {
    // Payment logic
  } catch (error) {
    if (error.name === 'NetworkError') {
      alert('Network error. Please check your internet connection.');
    } else {
      alert('An error occurred. Please try again.');
    }
  }
};
```

## Styling

Add these styles to your CSS:

```css
.payment-button {
  background-color: #3399cc;
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.3s;
}

.payment-button:hover {
  background-color: #2980b9;
}

.payment-button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}
```

## Security Considerations

1. **API Key Security**
   - Never expose your Razorpay secret key in frontend code
   - Always use environment variables for API keys
   - Use test mode keys during development

2. **Payment Verification**
   - Always verify payments on the backend
   - Use the signature verification provided by Razorpay
   - Store payment details securely

3. **Error Handling**
   - Implement proper error handling
   - Log errors for debugging
   - Show user-friendly error messages

## Support

For any issues or questions:
1. Check Razorpay documentation: https://razorpay.com/docs/
2. Contact Razorpay support: support@razorpay.com
3. Check your backend logs for detailed error messages 