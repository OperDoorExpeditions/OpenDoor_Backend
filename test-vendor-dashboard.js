import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';
let vendorToken = null;
let adminToken = null;
let testPackageId = null;
let testBookingId = null;

// Test Vendor Registration
const testVendorRegistration = async () => {
  try {
    console.log('🔐 Testing Vendor Registration...');
    
    const response = await fetch(`${BASE_URL}/vendors/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Test Vendor',
        email: 'testvendor@example.com',
        phone: '9876543210',
        company: 'Test Travel Company',
        address: 'Mumbai, Maharashtra',
        password: 'testpassword123'
      })
    });

    const data = await response.json();
    console.log('Registration Response:', data);
    
    if (response.ok) {
      console.log('✅ Vendor registration successful!');
    } else {
      console.log('❌ Vendor registration failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing vendor registration:', error);
  }
};

// Test Vendor Login
const testVendorLogin = async () => {
  try {
    console.log('\n🔑 Testing Vendor Login...');
    
    const response = await fetch(`${BASE_URL}/vendors/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'testvendor@example.com',
        password: 'testpassword123'
      })
    });

    const data = await response.json();
    console.log('Login Response:', data);
    
    if (response.ok) {
      vendorToken = data.token;
      console.log('✅ Vendor login successful!');
      console.log('Token:', vendorToken.substring(0, 50) + '...');
    } else {
      console.log('❌ Vendor login failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing vendor login:', error);
  }
};

// Test Get Dashboard
const testGetDashboard = async () => {
  try {
    console.log('\n📊 Testing Get Dashboard...');
    
    const response = await fetch(`${BASE_URL}/vendors/dashboard`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${vendorToken}`,
        'Content-Type': 'application/json',
      }
    });

    const data = await response.json();
    console.log('Dashboard Response:', data);
    
    if (response.ok) {
      console.log('✅ Dashboard data fetched successfully!');
      console.log('Analytics:', data.data.analytics);
    } else {
      console.log('❌ Dashboard fetch failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing dashboard:', error);
  }
};

// Test Create Package
const testCreatePackage = async () => {
  try {
    console.log('\n📦 Testing Create Package...');
    
    const response = await fetch(`${BASE_URL}/vendors/trips`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${vendorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Test Package for Vendor',
        description: 'This is a test package created by vendor',
        overview: 'Amazing test package with great features',
        duration: '3 Days',
        originalPrice: '8000',
        offerPrice: '7200',
        city: 'Mumbai',
        state: 'Maharashtra',
        category: '64f1a2b3c4d5e6f7g8h9i0j1', // You'll need to replace with actual category ID
        maxParticipants: '15',
        isActive: true,
        tripType: 'Trek',
        season: 'Winter'
      })
    });

    const data = await response.json();
    console.log('Create Package Response:', data);
    
    if (response.ok) {
      testPackageId = data.trip._id;
      console.log('✅ Package created successfully!');
      console.log('Package ID:', testPackageId);
    } else {
      console.log('❌ Package creation failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing package creation:', error);
  }
};

// Test Update B2B Rates
const testUpdateB2BRates = async () => {
  try {
    console.log('\n💰 Testing Update B2B Rates...');
    
    const response = await fetch(`${BASE_URL}/vendors/packages/${testPackageId}/b2b-rates`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${vendorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        b2bRates: {
          basePrice: 6000,
          commission: 10,
          finalPrice: 5400
        },
        batchDates: [
          {
            startDate: '2024-01-15',
            endDate: '2024-01-18',
            price: '5400',
            seatsAvailable: 10,
            availability: true
          },
          {
            startDate: '2024-02-01',
            endDate: '2024-02-04',
            price: '5600',
            seatsAvailable: 8,
            availability: true
          }
        ]
      })
    });

    const data = await response.json();
    console.log('Update B2B Rates Response:', data);
    
    if (response.ok) {
      console.log('✅ B2B rates updated successfully!');
    } else {
      console.log('❌ B2B rates update failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing B2B rates update:', error);
  }
};

// Test Add Batch Date
const testAddBatchDate = async () => {
  try {
    console.log('\n📅 Testing Add Batch Date...');
    
    const response = await fetch(`${BASE_URL}/vendors/packages/${testPackageId}/batch-dates`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${vendorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        startDate: '2024-03-01',
        endDate: '2024-03-04',
        price: '5800',
        seatsAvailable: 12
      })
    });

    const data = await response.json();
    console.log('Add Batch Date Response:', data);
    
    if (response.ok) {
      console.log('✅ Batch date added successfully!');
    } else {
      console.log('❌ Batch date addition failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing batch date addition:', error);
  }
};

// Test Book Package
const testBookPackage = async () => {
  try {
    console.log('\n📋 Testing Book Package...');
    
    const response = await fetch(`${BASE_URL}/vendors/book-package`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${vendorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        packageId: testPackageId,
        customerDetails: {
          name: 'Test Customer',
          email: 'customer@example.com',
          phone: '9876543211'
        },
        participants: 2,
        totalAmount: 10800,
        advancePayment: 3000
      })
    });

    const data = await response.json();
    console.log('Book Package Response:', data);
    
    if (response.ok) {
      testBookingId = data.data._id;
      console.log('✅ Package booked successfully!');
      console.log('Booking ID:', testBookingId);
    } else {
      console.log('❌ Package booking failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing package booking:', error);
  }
};

// Test Payment Request
const testPaymentRequest = async () => {
  try {
    console.log('\n💸 Testing Payment Request...');
    
    const response = await fetch(`${BASE_URL}/vendors/payment-request`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${vendorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        bookingId: testBookingId,
        amount: 5000,
        reason: 'Advance payment for booking'
      })
    });

    const data = await response.json();
    console.log('Payment Request Response:', data);
    
    if (response.ok) {
      console.log('✅ Payment request sent successfully!');
    } else {
      console.log('❌ Payment request failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing payment request:', error);
  }
};

// Test Get Notifications
const testGetNotifications = async () => {
  try {
    console.log('\n🔔 Testing Get Notifications...');
    
    const response = await fetch(`${BASE_URL}/vendors/notifications`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${vendorToken}`,
        'Content-Type': 'application/json',
      }
    });

    const data = await response.json();
    console.log('Notifications Response:', data);
    
    if (response.ok) {
      console.log('✅ Notifications fetched successfully!');
      console.log('Notification count:', data.data.length);
    } else {
      console.log('❌ Notifications fetch failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing notifications:', error);
  }
};

// Run all tests
const runAllTests = async () => {
  console.log('🚀 Starting Vendor Dashboard Tests...\n');
  
  await testVendorRegistration();
  await testVendorLogin();
  await testGetDashboard();
  await testCreatePackage();
  await testUpdateB2BRates();
  await testAddBatchDate();
  await testBookPackage();
  await testPaymentRequest();
  await testGetNotifications();
  
  console.log('\n✨ All tests completed!');
};

runAllTests(); 