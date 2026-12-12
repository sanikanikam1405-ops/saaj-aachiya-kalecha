const express = require('express');
const router = express.Router();

const {
    getAllPayments,
    updatePaymentStatus
} = require('../controllers/paymentController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', authMiddleware, adminMiddleware, getAllPayments);
router.patch(
    '/:id/status',
    authMiddleware,
    adminMiddleware,
    updatePaymentStatus
);

module.exports = router;