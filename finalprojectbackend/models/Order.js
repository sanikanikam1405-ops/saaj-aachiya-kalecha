
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({

    design: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Design',
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    price: {
        type: Number,
        required: true,
        min: 0
    }

});

const orderSchema = new mongoose.Schema({

    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    items: {
        type: [orderItemSchema],
        required: true,
        validate: {
            validator: function (items) {
                return items.length > 0;
            },
            message: 'Order must contain at least one design'
        }
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    orderStatus: {
        type: String,
        enum: [
            'pending',
            'confirmed',
            'processing',
            'completed',
            'cancelled'
        ],
        default: 'pending'
    },

    notes: {
        type: String,
        trim: true,
        default: ''
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);
