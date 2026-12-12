const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route imports
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const designRoutes = require('./routes/designRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userOrderRoutes = require('./routes/userOrderRoutes');

const paymentRoutes = require('./routes/paymentRoutes');
const adminPaymentRoutes = require('./routes/adminPaymentRoutes');

const measurementRoutes = require('./routes/measurementRoutes');
const adminMeasurementRoutes = require('./routes/adminMeasurementRoutes');

const feedbackRoutes = require('./routes/feedbackRoutes');
const adminFeedbackRoutes = require('./routes/adminFeedbackRoutes');

const enquiryRoutes = require('./routes/enquiryRoutes');
const adminEnquiryRoutes = require('./routes/adminEnquiryRoutes');

// Public and customer routes
app.use('/api/auth', authRoutes);
app.use('/api/admin/designs', designRoutes);
app.use('/api/admin/orders', orderRoutes);
app.use('/api/orders', userOrderRoutes);

app.use('/api/payments', paymentRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/enquiries', enquiryRoutes);

// Admin routes
app.use('/api/admin/payments', adminPaymentRoutes);
app.use('/api/admin/measurements', adminMeasurementRoutes);
app.use('/api/admin/feedback', adminFeedbackRoutes);
app.use('/api/admin/enquiries', adminEnquiryRoutes);
app.use('/api/admin', adminRoutes);

// Home API
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Saaj Aaichya Kalecha Backend API!'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API Route Not Found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);

  res.status(500).json({
    success: false,
    message: 'Internal Server Error'
  });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI missing in .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected Successfully!');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Server Startup Error:', error.message);
    process.exit(1);
  }
};

startServer();