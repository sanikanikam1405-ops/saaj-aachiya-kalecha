const express = require('express');
const router = express.Router();

const {
  createPayment,
  getMyPayments,
  getAllPayments,
  updatePaymentStatus
} = require('../controllers/paymentController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.post('/', authMiddleware, createPayment);
router.get('/my-payments', authMiddleware, getMyPayments);

router.get(
  '/admin/all',
  authMiddleware,
  adminMiddleware,
  getAllPayments
);

router.patch(
  '/admin/:id/status',
  authMiddleware,
  adminMiddleware,
  updatePaymentStatus
);

module.exports = router;