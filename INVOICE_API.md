# Trippy India - Invoice API Documentation

## Overview
The Invoice API provides endpoints for generating and managing booking invoices. All endpoints are prefixed with `/api/invoices`.

## Base URL
```
https://trippy-backend-qequ.onrender.com/api/invoices
```

## Authentication
All endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## API Endpoints

### 1. Generate Invoice
Generates a new invoice for a booking.

```http
GET /api/invoices/:bookingId
```

#### Path Parameters
| Parameter | Type   | Description                    |
|-----------|--------|--------------------------------|
| bookingId | string | Unique identifier of booking   |

#### Sample Request
```bash
curl -X GET \
  'https://trippy-backend-qequ.onrender.com/api/invoices/BOOK-1750085019260' \
  -H 'Authorization: Bearer your_jwt_token'
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Invoice generated successfully",
  "data": {
    "invoiceUrl": "https://res.cloudinary.com/dwy4ywisc/raw/upload/v1/trippy-invoices/invoice-BOOK-1750085019260.pdf",
    "bookingId": "BOOK-1750085019260"
  }
}
```

#### Error Responses

1. Booking Not Found (404)
```json
{
  "success": false,
  "message": "Booking not found"
}
```

2. Invalid Booking Status (400)
```json
{
  "success": false,
  "message": "Invoice can only be generated for confirmed and paid bookings"
}
```

3. Server Error (500)
```json
{
  "success": false,
  "message": "Error generating invoice",
  "error": "Detailed error message"
}
```

### 2. Get Invoice URL
Retrieves the existing invoice URL for a booking.

```http
GET /api/invoices/url/:bookingId
```

#### Path Parameters
| Parameter | Type   | Description                    |
|-----------|--------|--------------------------------|
| bookingId | string | Unique identifier of booking   |

#### Sample Request
```bash
curl -X GET \
  'https://trippy-backend-qequ.onrender.com/api/invoices/url/BOOK-1750085019260' \
  -H 'Authorization: Bearer your_jwt_token'
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "invoiceUrl": "https://res.cloudinary.com/dwy4ywisc/raw/upload/v1/trippy-invoices/invoice-BOOK-1750085019260.pdf",
    "bookingId": "BOOK-1750085019260"
  }
}
```

#### Error Responses

1. Booking Not Found (404)
```json
{
  "success": false,
  "message": "Booking not found"
}
```

2. Invoice Not Generated (404)
```json
{
  "success": false,
  "message": "Invoice not generated yet"
}
```

## Frontend Integration Examples

### React Example
```javascript
// InvoiceService.js
const API_URL = 'https://trippy-backend-qequ.onrender.com/api/invoices';

export const generateInvoice = async (bookingId) => {
  try {
    const response = await fetch(`${API_URL}/${bookingId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error generating invoice:', error);
    throw error;
  }
};

export const getInvoiceUrl = async (bookingId) => {
  try {
    const response = await fetch(`${API_URL}/url/${bookingId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting invoice URL:', error);
    throw error;
  }
};

// InvoiceComponent.jsx
import React, { useState } from 'react';
import { generateInvoice, getInvoiceUrl } from './InvoiceService';

const InvoiceComponent = ({ bookingId }) => {
  const [invoiceUrl, setInvoiceUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerateInvoice = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await generateInvoice(bookingId);
      if (response.success) {
        setInvoiceUrl(response.data.invoiceUrl);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Failed to generate invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleGetInvoiceUrl = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getInvoiceUrl(bookingId);
      if (response.success) {
        setInvoiceUrl(response.data.invoiceUrl);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Failed to get invoice URL');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Invoice Management</h2>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {invoiceUrl && (
        <div>
          <p>Invoice generated successfully!</p>
          <a href={invoiceUrl} target="_blank" rel="noopener noreferrer">
            View Invoice
          </a>
        </div>
      )}
      <button onClick={handleGenerateInvoice} disabled={loading}>
        Generate Invoice
      </button>
      <button onClick={handleGetInvoiceUrl} disabled={loading}>
        Get Invoice URL
      </button>
    </div>
  );
};

export default InvoiceComponent;
```

### Axios Example
```javascript
// invoiceService.js
import axios from 'axios';

const API_URL = 'https://trippy-backend-qequ.onrender.com/api/invoices';

const invoiceService = {
  generateInvoice: async (bookingId) => {
    try {
      const response = await axios.get(`${API_URL}/${bookingId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getInvoiceUrl: async (bookingId) => {
    try {
      const response = await axios.get(`${API_URL}/url/${bookingId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export default invoiceService;
```

## Error Codes

| Status Code | Description                    |
|-------------|--------------------------------|
| 200         | Success                        |
| 400         | Bad Request                    |
| 401         | Unauthorized                   |
| 404         | Not Found                      |
| 500         | Internal Server Error          |

## Rate Limiting
- 100 requests per minute per IP
- 1000 requests per hour per user

## Best Practices

1. **Error Handling**
```javascript
try {
  const response = await generateInvoice(bookingId);
  if (response.success) {
    // Handle success
  } else {
    // Handle API error
  }
} catch (error) {
  // Handle network/other errors
}
```

2. **Loading States**
```javascript
const [loading, setLoading] = useState(false);

const handleGenerate = async () => {
  setLoading(true);
  try {
    // API call
  } finally {
    setLoading(false);
  }
};
```

3. **Caching**
```javascript
const [invoiceUrl, setInvoiceUrl] = useState(null);

// Cache the URL for 1 hour
const CACHE_DURATION = 3600000; // 1 hour in milliseconds
const cacheKey = `invoice_${bookingId}`;

const getCachedInvoiceUrl = () => {
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    const { url, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp < CACHE_DURATION) {
      return url;
    }
  }
  return null;
};
```

## Testing

### Using Postman
1. Import the following collection:
```json
{
  "info": {
    "name": "Trippy Invoice API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Generate Invoice",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/invoices/:bookingId",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{token}}"
          }
        ]
      }
    },
    {
      "name": "Get Invoice URL",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/invoices/url/:bookingId",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{token}}"
          }
        ]
      }
    }
  ]
}
```

2. Set environment variables:
   - `baseUrl`: https://trippy-backend-qequ.onrender.com
   - `token`: Your JWT token

## Support
For API support:
- Email: api-support@trippyindia.com
- Documentation: https://docs.trippyindia.com
- Status Page: https://status.trippyindia.com 