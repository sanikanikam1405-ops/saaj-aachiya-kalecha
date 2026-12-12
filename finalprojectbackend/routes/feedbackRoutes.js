const express = require('express');
const router = express.Router();

const {
  createFeedback,
  getMyFeedback
} = require('../controllers/feedbackController');

const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, createFeedback);
router.get('/my-feedback', authMiddleware, getMyFeedback);

module.exports = router;