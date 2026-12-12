const express = require('express');
const router = express.Router();

const {
  createMyOrder,
  getMyOrders
} = require('../controllers/orderController');

const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, createMyOrder);
router.get('/my-orders', authMiddleware, getMyOrders);

module.exports = router;