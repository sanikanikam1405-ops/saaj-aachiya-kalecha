const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Order = require('../models/Order');

const allowedMethods = [
    'cash_on_delivery',
    'upi_manual',
    'bank_transfer'
];

const allowedStatuses = [
    'pending',
    'paid',
    'failed',
    'refunded'
];

// Create a payment record for the logged-in customer's order
exports.createPayment = async (req, res) => {
    try {
        if (req.user.role !== 'user') {
            return res.status(403).json({
                success: false,
                message: 'Customer account required'
            });
        }

        const { orderId, paymentMethod, referenceNumber = '' } = req.body;

        if (!mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Order ID'
            });
        }

        if (!allowedMethods.includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment method'
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            customer: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        if (order.orderStatus === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Payment cannot be created for a cancelled order'
            });
        }

        const existingPayment = await Payment.findOne({ order: order._id });

        if (existingPayment) {
            return res.status(409).json({
                success: false,
                message: 'Payment record already exists for this order'
            });
        }

        const payment = await Payment.create({
            order: order._id,
            customer: req.user.id,
            amount: order.totalAmount,
            paymentMethod,
            referenceNumber:
                typeof referenceNumber === 'string' ? referenceNumber.trim() : ''
        });

        return res.status(201).json({
            success: true,
            message: 'Payment Record Created Successfully',
            payment
        });
    } catch (error) {
        console.error('Create Payment Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to create payment record'
        });
    }
};

// Get logged-in customer's payments
exports.getMyPayments = async (req, res) => {
    try {
        if (req.user.role !== 'user') {
            return res.status(403).json({
                success: false,
                message: 'Customer account required'
            });
        }

        const payments = await Payment.find({
            customer: req.user.id
        })
            .populate('order', 'orderStatus totalAmount createdAt')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: payments.length,
            payments
        });
    } catch (error) {
        console.error('Get My Payments Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch your payments'
        });
    }
};

// Get all payments (admin)
exports.getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate('customer', 'fullName email mobile')
            .populate('order', 'orderStatus totalAmount createdAt')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: payments.length,
            payments
        });
    } catch (error) {
        console.error('Get All Payments Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch payments'
        });
    }
};

// Update payment status (admin)
exports.updatePaymentStatus = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Payment ID'
            });
        }

        const { paymentStatus } = req.body;

        if (!allowedStatuses.includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment status'
            });
        }

        const payment = await Payment.findByIdAndUpdate(
            req.params.id,
            { paymentStatus },
            { new: true, runValidators: true }
        );

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Payment Status Updated Successfully',
            payment
        });
    } catch (error) {
        console.error('Update Payment Status Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update payment status'
        });
    }
};