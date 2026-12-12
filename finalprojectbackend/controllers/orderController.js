const mongoose = require('mongoose');
const Order = require('../models/Order');
const User = require('../models/User');
const Design = require('../models/Design');
const Payment = require('../models/Payment');

const allowedPaymentMethods = [
    'cash_on_delivery',
    'upi_manual',
    'bank_transfer'
];

// CREATE ORDER BY ADMIN
exports.createOrder = async (req, res) => {
    try {
        const { customer, items, notes } = req.body;

        if (!customer || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Customer and at least one design are required'
            });
        }

        if (!mongoose.isValidObjectId(customer)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Customer ID'
            });
        }

        const user = await User.findById(customer);

        if (!user || user.role !== 'user') {
            return res.status(404).json({
                success: false,
                message: 'Customer Not Found'
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            if (!item || !mongoose.isValidObjectId(item.design)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Design ID'
                });
            }

            if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid quantity'
                });
            }

            const design = await Design.findOne({
                _id: item.design,
                status: 'active'
            });

            if (!design) {
                return res.status(404).json({
                    success: false,
                    message: 'Active Design Not Found'
                });
            }

            totalAmount += design.price * item.quantity;

            orderItems.push({
                design: design._id,
                quantity: item.quantity,
                price: design.price
            });
        }

        const order = await Order.create({
            customer: user._id,
            items: orderItems,
            totalAmount,
            notes: typeof notes === 'string' ? notes : ''
        });

        return res.status(201).json({
            success: true,
            message: 'Order Created Successfully',
            order
        });
    } catch (error) {
        console.error('Admin Create Order Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to create order'
        });
    }
};

// CREATE ORDER AND PAYMENT BY LOGGED-IN USER
exports.createMyOrder = async (req, res) => {
    try {
        if (req.user.role !== 'user') {
            return res.status(403).json({
                success: false,
                message: 'Customer account required to place an order'
            });
        }

        const { items, notes } = req.body;
        const paymentMethod =
            req.body.paymentMethod || 'cash_on_delivery';

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please select at least one design'
            });
        }

        if (!allowedPaymentMethods.includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment method'
            });
        }

        const user = await User.findById(req.user.id);

        if (!user || user.role !== 'user') {
            return res.status(404).json({
                success: false,
                message: 'Customer Not Found'
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            if (!item || !mongoose.isValidObjectId(item.design)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Design ID'
                });
            }

            if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid quantity'
                });
            }

            const design = await Design.findOne({
                _id: item.design,
                status: 'active'
            });

            if (!design) {
                return res.status(404).json({
                    success: false,
                    message: 'Active Design Not Found'
                });
            }

            totalAmount += design.price * item.quantity;

            orderItems.push({
                design: design._id,
                quantity: item.quantity,
                price: design.price
            });
        }

        const order = await Order.create({
            customer: user._id,
            items: orderItems,
            totalAmount,
            notes: typeof notes === 'string' ? notes : ''
        });

        const payment = await Payment.create({
            order: order._id,
            customer: user._id,
            amount: totalAmount,
            paymentMethod,
            paymentStatus: 'pending',
            referenceNumber:
                typeof req.body.referenceNumber === 'string'
                    ? req.body.referenceNumber.trim()
                    : ''
        });

        return res.status(201).json({
            success: true,
            message: 'Order and Payment Created Successfully',
            order,
            payment
        });
    } catch (error) {
        console.error('Create User Order Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to place order or create payment'
        });
    }
};

// GET ALL ORDERS (ADMIN)
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('customer', 'fullName email mobile')
            .populate('items.design', 'designName price')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: orders.length,
            orders
        });
    } catch (error) {
        console.error('Get All Orders Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch orders'
        });
    }
};

// GET LOGGED-IN USER'S ORDERS
exports.getMyOrders = async (req, res) => {
    try {
        if (req.user.role !== 'user') {
            return res.status(403).json({
                success: false,
                message: 'Customer account required'
            });
        }

        const orders = await Order.find({
            customer: req.user.id
        })
            .populate('items.design', 'designName price')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: orders.length,
            orders
        });
    } catch (error) {
        console.error('Get My Orders Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch your orders'
        });
    }
};

// GET SINGLE ORDER (ADMIN)
exports.getSingleOrder = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Order ID'
            });
        }

        const order = await Order.findById(req.params.id)
            .populate('customer', 'fullName email mobile')
            .populate('items.design', 'designName price');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order Not Found'
            });
        }

        return res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        console.error('Get Single Order Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch order'
        });
    }
};

// UPDATE ORDER STATUS (ADMIN)
exports.updateOrderStatus = async (req, res) => {
    try {
        const allowedStatuses = [
            'pending',
            'confirmed',
            'processing',
            'completed',
            'cancelled'
        ];

        const { orderStatus } = req.body;

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Order Status'
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Order ID'
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order Not Found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Order Status Updated Successfully',
            order
        });
    } catch (error) {
        console.error('Update Order Status Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update order status'
        });
    }
};

// DELETE ORDER (ADMIN)
exports.deleteOrder = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Order ID'
            });
        }

        const order = await Order.findByIdAndDelete(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order Not Found'
            });
        }

        await Payment.deleteMany({ order: order._id });

        return res.status(200).json({
            success: true,
            message: 'Order and related payment deleted successfully'
        });
    } catch (error) {
        console.error('Delete Order Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to delete order'
        });
    }
};