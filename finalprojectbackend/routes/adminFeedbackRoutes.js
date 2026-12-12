const express = require('express');
const router = express.Router();

const {
  getAllFeedback
} = require('../controllers/feedbackController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', authMiddleware, adminMiddleware, getAllFeedback);

module.exports = router;