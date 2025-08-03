import express from 'express';
import vendorController from '../controllers/vendorController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// 🔐 Authentication Routes
router.post('/register', vendorController.register);
router.post('/login', vendorController.login);

// 📊 Dashboard Routes (Protected)
router.get('/dashboard', authMiddleware, vendorController.getDashboard);
router.get('/packages', authMiddleware, vendorController.getMyPackages);
router.get('/bookings', authMiddleware, vendorController.getMyBookings);
router.get('/notifications', authMiddleware, vendorController.getNotifications);

// 💰 B2B Rates & Batch Dates (Protected)
router.put('/packages/:packageId/b2b-rates', authMiddleware, vendorController.updateB2BRates);
router.post('/packages/:packageId/batch-dates', authMiddleware, vendorController.addBatchDate);

// 📅 Booking System (Protected)
router.post('/book-package', authMiddleware, vendorController.bookPackage);

// 💸 Payment Requests (Protected)
router.post('/payment-request', authMiddleware, vendorController.requestPayment);

// 🔔 Notifications (Protected)
router.put('/notifications/:notificationId/read', authMiddleware, vendorController.markNotificationRead);

// 🚀 Legacy Trip CRUD (Protected)
router.post('/trips', authMiddleware, vendorController.createTrip);
router.get('/trips', authMiddleware, vendorController.getMyTrips);
router.put('/trips/:id', authMiddleware, vendorController.updateTrip);
router.delete('/trips/:id', authMiddleware, vendorController.deleteTrip);

export default router;