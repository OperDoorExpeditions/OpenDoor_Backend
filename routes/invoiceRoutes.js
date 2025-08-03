import express from 'express';
import { generateInvoice, getInvoiceUrl } from '../controllers/invoiceController.js';

const router = express.Router();

// Invoice Routes
router.get('/:bookingId', generateInvoice);
router.get('/url/:bookingId', getInvoiceUrl);

export default router; 