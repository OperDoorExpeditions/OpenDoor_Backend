import Vendor from '../models/Vendor.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Package from '../models/Package.js';
import Booking from '../models/Booking.js';
import Notification from '../models/Notification.js';
import { io } from '../utils/socketInstance.js';

const vendorController = {
  // Vendor Registration
  register: async (req, res) => {
    try {
      const { name, email, phone, company, address, password } = req.body;
      const existingVendor = await Vendor.findOne({ $or: [{ email }, { phone }] });
      if (existingVendor) {
        return res.status(400).json({ message: 'Vendor already exists with this email or phone.' });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const vendor = new Vendor({
        name,
        email,
        phone,
        company,
        address,
        password: hashedPassword
      });
      await vendor.save();
      res.status(201).json({ message: 'Vendor registered successfully.' });
    } catch (error) {
      res.status(500).json({ message: 'Registration failed', error });
    }
  },

  // Vendor Login
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      const vendor = await Vendor.findOne({ email });
      if (!vendor) {
        return res.status(404).json({ message: 'Vendor not found.' });
      }
      const isMatch = await bcrypt.compare(password, vendor.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials.' });
      }
      const token = jwt.sign({ id: vendor._id, role: 'vendor' }, process.env.JWT_SECRET, { expiresIn: '7d' });
      res.status(200).json({ token, vendor });
    } catch (error) {
      res.status(500).json({ message: 'Login failed', error });
    }
  },

  // Get Vendor Dashboard Data
  getDashboard: async (req, res) => {
    try {
      const vendorId = req.user.id;
      
      // Get vendor's packages with analytics
      const packages = await Package.find({ vendor: vendorId })
        .populate('category', 'name')
        .lean();

      // Get bookings for vendor's packages
      const packageIds = packages.map(pkg => pkg._id);
      const bookings = await Booking.find({ 
        package: { $in: packageIds } 
      }).populate('customer', 'name email phone');

      // Calculate analytics
      const totalPackages = packages.length;
      const totalBookings = bookings.length;
      const totalRevenue = bookings.reduce((sum, booking) => sum + (booking.totalAmount || 0), 0);
      const activeBookings = bookings.filter(booking => booking.status === 'confirmed').length;

      // Get recent notifications
      const notifications = await Notification.find({ 
        recipient: vendorId,
        recipientType: 'vendor'
      }).sort({ createdAt: -1 }).limit(10);

      res.status(200).json({
        success: true,
        data: {
          analytics: {
            totalPackages,
            totalBookings,
            totalRevenue,
            activeBookings
          },
          packages,
          recentBookings: bookings.slice(0, 5),
          notifications
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to fetch dashboard data', error: error.message });
    }
  },

  // Get Vendor's Packages with B2B Rates
  getMyPackages: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const packages = await Package.find({ vendor: vendorId })
        .populate('category', 'name')
        .populate('vendor', 'name company')
        .sort({ createdAt: -1 });

      res.status(200).json({ success: true, data: packages });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to fetch packages', error: error.message });
    }
  },

  // Update Package B2B Rates
  updateB2BRates: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const { packageId } = req.params;
      const { b2bRates, batchDates } = req.body;

      const package = await Package.findOne({ _id: packageId, vendor: vendorId });
      if (!package) {
        return res.status(404).json({ success: false, message: 'Package not found or not authorized' });
      }

      // Update B2B rates and batch dates
      if (b2bRates) package.b2bRates = b2bRates;
      if (batchDates) package.batchDates = batchDates;

      await package.save();

      // Send real-time notification
      const notification = new Notification({
        recipient: vendorId,
        recipientType: 'vendor',
        type: 'package_update',
        title: 'Package Updated',
        message: `B2B rates updated for package: ${package.name}`,
        data: { packageId: package._id }
      });
      await notification.save();

      // Emit real-time notification
      io.to(`vendor_${vendorId}`).emit('notification', {
        type: 'package_update',
        title: 'Package Updated',
        message: `B2B rates updated for package: ${package.name}`
      });

      res.status(200).json({ success: true, message: 'B2B rates updated successfully', data: package });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to update B2B rates', error: error.message });
    }
  },

  // Add Custom Batch Date
  addBatchDate: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const { packageId } = req.params;
      const { startDate, endDate, price, seatsAvailable } = req.body;

      const package = await Package.findOne({ _id: packageId, vendor: vendorId });
      if (!package) {
        return res.status(404).json({ success: false, message: 'Package not found or not authorized' });
      }

      // Add new batch date
      package.batchDates.push({
        startDate,
        endDate,
        price,
        seatsAvailable: seatsAvailable || 10,
        availability: true
      });

      await package.save();

      // Send real-time notification
      const notification = new Notification({
        recipient: vendorId,
        recipientType: 'vendor',
        type: 'batch_date_added',
        title: 'New Batch Date Added',
        message: `New batch date added for package: ${package.name}`,
        data: { packageId: package._id, batchDate: { startDate, endDate, price } }
      });
      await notification.save();

      // Emit real-time notification
      io.to(`vendor_${vendorId}`).emit('notification', {
        type: 'batch_date_added',
        title: 'New Batch Date Added',
        message: `New batch date added for package: ${package.name}`
      });

      res.status(200).json({ success: true, message: 'Batch date added successfully', data: package });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to add batch date', error: error.message });
    }
  },

  // Book Package (Vendor Booking)
  bookPackage: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const { packageId, customerDetails, participants, batchDateId, totalAmount, advancePayment } = req.body;

      const package = await Package.findById(packageId);
      if (!package) {
        return res.status(404).json({ success: false, message: 'Package not found' });
      }

      // Create booking
      const booking = new Booking({
        package: packageId,
        vendor: vendorId,
        customer: customerDetails,
        participants,
        batchDate: batchDateId,
        totalAmount,
        advancePayment,
        status: 'pending',
        bookingType: 'vendor_booking'
      });

      await booking.save();

      // Send real-time notification to admin
      const adminNotification = new Notification({
        recipient: 'admin', // You'll need to set up admin notification system
        recipientType: 'admin',
        type: 'vendor_booking',
        title: 'New Vendor Booking',
        message: `Vendor ${req.user.name} made a booking for package: ${package.name}`,
        data: { bookingId: booking._id, packageId, vendorId }
      });
      await adminNotification.save();

      // Emit real-time notification to admin
      io.to('admin').emit('notification', {
        type: 'vendor_booking',
        title: 'New Vendor Booking',
        message: `Vendor ${req.user.name} made a booking for package: ${package.name}`
      });

      res.status(201).json({ success: true, message: 'Booking created successfully', data: booking });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to create booking', error: error.message });
    }
  },

  // Get Vendor's Bookings
  getMyBookings: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const bookings = await Booking.find({ vendor: vendorId })
        .populate('package', 'name images')
        .populate('customer', 'name email phone')
        .sort({ createdAt: -1 });

      res.status(200).json({ success: true, data: bookings });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to fetch bookings', error: error.message });
    }
  },

  // Request Payment (Vendor to Admin)
  requestPayment: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const { bookingId, amount, reason } = req.body;

      const booking = await Booking.findOne({ _id: bookingId, vendor: vendorId });
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found' });
      }

      // Create payment request
      const paymentRequest = new PaymentRequest({
        vendor: vendorId,
        booking: bookingId,
        amount,
        reason,
        status: 'pending',
        type: 'vendor_to_admin'
      });

      await paymentRequest.save();

      // Send real-time notification to admin
      const adminNotification = new Notification({
        recipient: 'admin',
        recipientType: 'admin',
        type: 'payment_request',
        title: 'Payment Request',
        message: `Vendor ${req.user.name} requested payment of ₹${amount}`,
        data: { paymentRequestId: paymentRequest._id, bookingId, vendorId }
      });
      await adminNotification.save();

      // Emit real-time notification
      io.to('admin').emit('notification', {
        type: 'payment_request',
        title: 'Payment Request',
        message: `Vendor ${req.user.name} requested payment of ₹${amount}`
      });

      res.status(201).json({ success: true, message: 'Payment request sent successfully', data: paymentRequest });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to send payment request', error: error.message });
    }
  },

  // Get Notifications
  getNotifications: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const notifications = await Notification.find({ 
        recipient: vendorId,
        recipientType: 'vendor'
      }).sort({ createdAt: -1 });

      res.status(200).json({ success: true, data: notifications });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to fetch notifications', error: error.message });
    }
  },

  // Mark Notification as Read
  markNotificationRead: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const { notificationId } = req.params;

      const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, recipient: vendorId },
        { isRead: true },
        { new: true }
      );

      if (!notification) {
        return res.status(404).json({ success: false, message: 'Notification not found' });
      }

      res.status(200).json({ success: true, message: 'Notification marked as read', data: notification });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to mark notification as read', error: error.message });
    }
  },

  // Create a new trip/package for vendor
  createTrip: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const tripData = { ...req.body, vendor: vendorId };
      const trip = new Package(tripData);
      await trip.save();
      res.status(201).json({ message: 'Trip created successfully', trip });
    } catch (error) {
      res.status(500).json({ message: 'Failed to create trip', error });
    }
  },

  // Get all trips/packages for the logged-in vendor
  getMyTrips: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const trips = await Package.find({ vendor: vendorId });
      res.status(200).json(trips);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch trips', error });
    }
  },

  // Update a trip/package (only by the vendor who owns it)
  updateTrip: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const { id } = req.params;
      const trip = await Package.findOneAndUpdate(
        { _id: id, vendor: vendorId },
        req.body,
        { new: true }
      );
      if (!trip) return res.status(404).json({ message: 'Trip not found or not authorized' });
      res.status(200).json({ message: 'Trip updated', trip });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update trip', error });
    }
  },

  // Delete a trip/package (only by the vendor who owns it)
  deleteTrip: async (req, res) => {
    try {
      const vendorId = req.user.id;
      const { id } = req.params;
      const trip = await Package.findOneAndDelete({ _id: id, vendor: vendorId });
      if (!trip) return res.status(404).json({ message: 'Trip not found or not authorized' });
      res.status(200).json({ message: 'Trip deleted' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete trip', error });
    }
  }
};

export default vendorController;