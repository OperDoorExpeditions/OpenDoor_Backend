const express = require('express');
const { createInquiry, getAllInquiries, getInquiryById, updateInquiry, deleteInquiry } = require('../controllers/inquiryController');

const router = express.Router();

router.post('/create', createInquiry);
router.get('/all', getAllInquiries);
router.get('/:id', getInquiryById);
router.put('/update/:id', updateInquiry);
router.delete('/delete/:id', deleteInquiry);

module.exports = router;
