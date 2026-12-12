const express = require('express');
const router = express.Router();

const { getAllEnquiries } = require('../controllers/enquiryController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', authMiddleware, adminMiddleware, getAllEnquiries);

module.exports = router;