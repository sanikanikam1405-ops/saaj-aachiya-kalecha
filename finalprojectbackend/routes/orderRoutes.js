
const express = require('express');
const router = express.Router();

const {
    createOrder,
    getAllOrders,
    getSingleOrder,
    updateOrderStatus,
    deleteOrder
} = require('../controllers/orderController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// CREATE ORDER
router.post(
    '/',
    authMiddleware,
    adminMiddleware,
    createOrder
);

// GET ALL ORDERS
router.get(
    '/',
    authMiddleware,
    adminMiddleware,
    getAllOrders
);

// GET SINGLE ORDER
router.get(
    '/:id',
    authMiddleware,
    adminMiddleware,
    getSingleOrder
);

// UPDATE ORDER STATUS
router.patch(
    '/:id/status',
    authMiddleware,
    adminMiddleware,
    updateOrderStatus
);

// DELETE ORDER
router.delete(
    '/:id',
    authMiddleware,
    adminMiddleware,
    deleteOrder
);

module.exports = router;
