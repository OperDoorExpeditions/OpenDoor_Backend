# Package API Testing Guide

## Base URL
```
http://localhost:YOUR_PORT/api/packages
```

## Endpoints

### 1. Create Package (POST)
```
URL: /api/packages
Method: POST
Content-Type: multipart/form-data
```

#### Request Body (form-data)
```
name: Kedarkantha Trek
description: Experience the magical Kedarkantha trek in Uttarakhand, perfect for beginners and experienced trekkers alike.
overview: Kedarkantha is a 6-day trek that takes you through dense forests, meadows, and snow-covered peaks. The summit offers breathtaking 360-degree views of the Himalayas.
duration: 6 Days
originalPrice: 12999
offerPrice: 11999
advancePayment: 5000
location: Uttarakhand, India
category: 65f2e8b7c261e8a1234567890  // Replace with your actual category ID
itinerary: Day 1: Arrival at Sankri\nDay 2: Trek to Juda Ka Talab\nDay 3: Trek to Kedarkantha Base Camp\nDay 4: Summit Day\nDay 5: Trek back to Sankri\nDay 6: Departure
maxParticipants: 20
isActive: true
isFeatured: true
startDate: 2024-04-01
endDate: 2024-04-06
howToReach: Take a bus or private vehicle from Dehradun to Sankri (200 km, 8-9 hours)
fitnessRequired: Basic fitness level required. Regular walking or light exercise recommended.
cancellationPolicy: Free cancellation up to 7 days before trek. 50% refund for cancellations within 7 days.

// Arrays (send as JSON strings)
inclusions: ["Professional Trek Leader", "First Aid Kit", "Trekking Equipment", "Meals During Trek", "Accommodation in Tents"]
exclusions: ["Personal Expenses", "Transportation to Base Camp", "Insurance", "Any Emergency Evacuation"]
whatToCarry: [{"item": "Warm Jacket"}, {"item": "Trekking Shoes"}, {"item": "Water Bottle"}, {"item": "Sunglasses"}, {"item": "Sunscreen"}]
trekInfo: [{"title": "Best Time to Visit", "value": "December to March"}, {"title": "Maximum Altitude", "value": "12,500 ft"}, {"title": "Difficulty Level", "value": "Moderate"}]
batchDates: [{"startDate": "2024-04-01", "endDate": "2024-04-06", "price": "11999", "availability": true}, {"startDate": "2024-04-15", "endDate": "2024-04-20", "price": "11999", "availability": true}]
additionalServices: [{"name": "Porter Service", "description": "Personal porter to carry your backpack", "price": "2000", "isOptional": true}, {"name": "Transportation", "description": "Round trip transportation from Dehradun", "price": "3000", "isOptional": true}]
faq: [{"question": "What is the difficulty level of Kedarkantha trek?", "answer": "Kedarkantha is a moderate trek suitable for beginners with basic fitness."}, {"question": "What is the best time to do Kedarkantha trek?", "answer": "The best time is from December to March when you can experience snow."}]

// Files
cardImage: [file]
trekMap: [file]
gallery: [multiple files]
pdf: [file]
```

#### Expected Response
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "Kedarkantha Trek",
    // ... all other fields
  }
}
```

### 2. Get All Packages (GET)
```
URL: /api/packages
Method: GET
```

#### Expected Response
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "name": "Kedarkantha Trek",
      // ... all other fields
    }
  ]
}
```

### 3. Get Package by ID (GET)
```
URL: /api/packages/:id
Method: GET
```

#### Expected Response
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "Kedarkantha Trek",
    // ... all other fields
  }
}
```

### 4. Update Package (PUT)
```
URL: /api/packages/:id
Method: PUT
Content-Type: multipart/form-data
```

#### Request Body (form-data)
- Same as Create Package, but only include fields you want to update
- All fields are optional for update

#### Expected Response
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "Updated Package Name",
    // ... updated fields
  }
}
```

### 5. Delete Package (DELETE)
```
URL: /api/packages/:id
Method: DELETE
```

#### Expected Response
```json
{
  "success": true,
  "message": "Package deleted successfully"
}
```

## Important Notes

1. **File Uploads**:
   - For `cardImage`, `trekMap`, and `pdf`: Upload single file
   - For `gallery`: Can upload multiple files
   - All files should be in supported formats (jpg, png, pdf)

2. **Array Fields**:
   - Send as JSON strings in form-data
   - Make sure to properly escape quotes and special characters

3. **Required Fields**:
   - name
   - description
   - overview
   - duration
   - originalPrice
   - location
   - category (valid MongoDB ObjectId)
   - itinerary
   - maxParticipants

4. **Optional Fields**:
   - offerPrice
   - advancePayment
   - isActive
   - isFeatured
   - startDate
   - endDate
   - howToReach
   - fitnessRequired
   - cancellationPolicy
   - All array fields (inclusions, exclusions, etc.)
   - All file fields

5. **Testing Tips**:
   - Always replace `YOUR_PORT` with your actual server port
   - Replace category ID with a valid category ID from your database
   - Test with both valid and invalid data to ensure proper error handling
   - Check file upload size limits
   - Verify all required fields are properly validated

## Error Responses

```json
// Invalid Category ID
{
  "success": false,
  "message": "Invalid category ID"
}

// Category Not Found
{
  "success": false,
  "message": "Category not found"
}

// Package Not Found
{
  "success": false,
  "message": "Package not found"
}

// Server Error
{
  "success": false,
  "error": "Error message"
}
``` 