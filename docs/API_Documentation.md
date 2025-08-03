# Trippy India Backend API Documentation

## Table of Contents
1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Models](#models)
   - [Guide](#guide-model)
   - [Package](#package-model)
   - [Ad](#ad-model)
   - [Offer](#offer-model)
4. [API Endpoints](#api-endpoints)
   - [Guide API](#guide-api)
   - [Package API](#package-api)
   - [Ad API](#ad-api)
   - [Offer API](#offer-api)
5. [Error Handling](#error-handling)
6. [File Uploads](#file-uploads)

## Overview
This documentation describes the RESTful API endpoints for the Trippy India backend system. The API is built using Node.js, Express, and MongoDB.

## Authentication
[Authentication details will be added here]

## Models

### Guide Model
```javascript
{
  guideId: String,          // Unique identifier for the guide
  name: String,             // Guide's full name
  avatar: String,           // URL to guide's avatar image
  initials: String,         // Guide's initials
  specialization: [String], // Areas of expertise
  experience: String,       // Years of experience
  languages: [String],      // Languages spoken
  status: String,           // "Active", "Inactive", "On Leave"
  rating: Number,           // Guide's rating (0-5)
  totalRatings: Number,     // Total number of ratings
  totalBookings: Number,    // Total number of bookings
  isVerified: Boolean,      // Verification status
  notes: String,            // Additional notes
  tags: [String],           // Tags for categorization
  assignedPackages: [{      // Packages assigned to guide
    type: mongoose.Schema.Types.ObjectId,
    ref: "Package"
  }]
}
```

### Package Model
```javascript
{
  name: String,             // Package name
  description: String,      // Detailed description
  overview: String,         // Brief overview
  duration: String,         // Trip duration
  originalPrice: String,    // Original price
  offerPrice: String,       // Discounted price
  advancePayment: String,   // Advance payment amount
  location: String,         // Package location
  category: ObjectId,       // Reference to Category
  inclusions: [String],     // What's included
  exclusions: [String],     // What's not included
  itinerary: [{            // Day-wise itinerary
    day: Number,
    title: String,
    description: String
  }],
  maxParticipants: String,  // Maximum participants
  isActive: Boolean,        // Package status
  isFeatured: Boolean,      // Featured package flag
  startDate: String,        // Package start date
  endDate: String,          // Package end date
  howToReach: [String],     // How to reach instructions
  fitnessRequired: [String],// Fitness requirements
  cancellationPolicy: [String], // Cancellation policy
  whatToCarry: [{          // Items to carry
    item: String
  }],
  trekInfo: [{             // Trek information
    title: String,
    value: String
  }],
  batchDates: [{           // Available batch dates
    startDate: String,
    endDate: String,
    price: String,
    availability: Boolean
  }],
  additionalServices: [{    // Additional services
    name: String,
    description: String,
    price: String,
    isOptional: Boolean
  }],
  faq: [{                  // Frequently asked questions
    question: String,
    answer: String
  }],
  images: {                // Package images
    cardImage: String,
    trekMap: String,
    gallery: [String]
  },
  pdf: [String],           // PDF documents
  assignedGuides: [{       // Guides assigned to package
    type: mongoose.Schema.Types.ObjectId,
    ref: "Guide"
  }]
}
```

### Ad Model
```javascript
{
  title: String,           // Ad title
  type: String,            // "Banner", "Popup", "Sidebar"
  mediaType: String,       // "Image", "Video"
  placement: String,       // Ad placement location
  startDate: Date,         // Ad start date
  endDate: Date,           // Ad end date
  status: String,          // "Active", "Scheduled", "Expired"
  views: Number,           // Number of views
  clicks: Number,          // Number of clicks
  mediaUrl: String,        // Media URL
  mediaFile: String,       // Media file path
  isActive: Boolean        // Ad status
}
```

### Offer Model
```javascript
{
  title: String,           // Offer title
  code: String,            // Unique offer code
  discount: String,        // Discount amount/percentage
  minBooking: String,      // Minimum booking amount
  validFor: String,        // Valid for description
  startDate: Date,         // Offer start date
  endDate: Date,           // Offer end date
  status: String,          // "Active", "Scheduled", "Expired"
  redemptions: Number,     // Number of redemptions
  isActive: Boolean,       // Offer status
  totalUses: Number,       // Total number of uses
  maxUses: Number,         // Maximum allowed uses
  description: String,     // Offer description
  termsAndConditions: [String] // Terms and conditions
}
```

## API Endpoints

### Guide API

#### Create Guide
```http
POST /api/guides
Content-Type: multipart/form-data

Body:
- name: String (required)
- initials: String
- specialization: [String]
- experience: String
- languages: [String]
- status: String
- rating: Number
- notes: String
- tags: [String]
- avatar: File
```

#### Get All Guides
```http
GET /api/guides?status=Active&specialization=trekking&rating=4
```

#### Get Guide by ID
```http
GET /api/guides/:id
```

#### Update Guide
```http
PUT /api/guides/:id
Content-Type: multipart/form-data

Body: Same as create guide
```

#### Delete Guide
```http
DELETE /api/guides/:id
```

#### Assign Package to Guide
```http
POST /api/guides/assign-package
Content-Type: application/json

Body:
{
  "guideId": "guide_id",
  "packageId": "package_id"
}
```

#### Remove Package from Guide
```http
POST /api/guides/remove-package
Content-Type: application/json

Body:
{
  "guideId": "guide_id",
  "packageId": "package_id"
}
```

#### Get Guide's Packages
```http
GET /api/guides/:id/packages
```

### Ad API

#### Create Ad
```http
POST /api/ads
Content-Type: multipart/form-data

Body:
- title: String (required)
- type: String (required) ["Banner", "Popup", "Sidebar"]
- mediaType: String (required) ["Image", "Video"]
- placement: String (required)
- startDate: Date (required)
- endDate: Date (required)
- mediaFile: File
```

#### Get All Ads
```http
GET /api/ads?type=Banner&status=Active&placement=homepage
```

#### Get Ad by ID
```http
GET /api/ads/:id
```

#### Update Ad
```http
PUT /api/ads/:id
Content-Type: multipart/form-data

Body: Same as create ad
```

#### Delete Ad
```http
DELETE /api/ads/:id
```

#### Track Ad View
```http
POST /api/ads/:id/view
```

#### Track Ad Click
```http
POST /api/ads/:id/click
```

### Offer API

#### Create Offer
```http
POST /api/offers
Content-Type: application/json

Body:
{
  "title": String (required),
  "code": String (required),
  "discount": String (required),
  "minBooking": String (required),
  "validFor": String (required),
  "startDate": Date (required),
  "endDate": Date (required),
  "maxUses": Number,
  "description": String,
  "termsAndConditions": [String]
}
```

#### Get All Offers
```http
GET /api/offers?status=Active&validFor=trekking
```

#### Get Offer by ID
```http
GET /api/offers/:id
```

#### Update Offer
```http
PUT /api/offers/:id
Content-Type: application/json

Body: Same as create offer
```

#### Delete Offer
```http
DELETE /api/offers/:id
```

#### Validate Offer
```http
POST /api/offers/validate
Content-Type: application/json

Body:
{
  "code": String (required),
  "amount": String (required)
}
```

#### Redeem Offer
```http
POST /api/offers/redeem
Content-Type: application/json

Body:
{
  "code": String (required)
}
```

## Error Handling

The API uses standard HTTP status codes and returns JSON responses in the following format:

```javascript
{
  "success": Boolean,
  "message": String,    // For error messages
  "error": String,      // For detailed error information
  "data": Object        // For successful responses
}
```

Common status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 404: Not Found
- 500: Internal Server Error

## File Uploads

The API supports file uploads for:
- Guide avatars
- Ad media files (images/videos)

File uploads are handled using Multer middleware and stored in Cloudinary. The maximum file size and allowed file types are configured in the middleware.

### File Upload Configuration
```javascript
{
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    // Allowed file types
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'video/mp4'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
}
```

## Environment Variables

Required environment variables:
```env
MONGODB_URI=your_mongodb_uri
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
PORT=5000
```

## Rate Limiting

API rate limiting is implemented to prevent abuse:
- 100 requests per 15 minutes for authenticated users
- 50 requests per 15 minutes for unauthenticated users

## Security

- All API endpoints are protected with appropriate authentication
- File uploads are validated for type and size
- Input validation is implemented for all endpoints
- Error messages are sanitized to prevent information leakage
- CORS is configured to allow requests from specific origins 