const express = require('express');
const router = express.Router();

const {
  getAllMeasurements
} = require('../controllers/measurementController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', authMiddleware, adminMiddleware, getAllMeasurements);

module.exports = router;