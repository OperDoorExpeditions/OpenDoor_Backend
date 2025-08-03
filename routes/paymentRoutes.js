import express from 'express';
import { createOrder, validatePayment, getPaymentDetails } from '../controllers/paymentController.js';

const router = express.Router();

// Payment Routes
router.post('/create-order', createOrder);
router.post('/verify', validatePayment);
router.get('/booking/:bookingId', getPaymentDetails);

export default router; 