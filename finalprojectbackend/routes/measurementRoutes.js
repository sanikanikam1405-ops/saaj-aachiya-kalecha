const express = require('express');
const router = express.Router();

const {
  getMyMeasurements,
  saveMyMeasurements
} = require('../controllers/measurementController');

const authMiddleware = require('../middleware/authMiddleware');

router.get('/my-measurements', authMiddleware, getMyMeasurements);
router.put('/my-measurements', authMiddleware, saveMyMeasurements);

module.exports = router;