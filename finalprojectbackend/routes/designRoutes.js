
const express = require('express');
const router = express.Router();

const {
    createDesign,
    getAllDesigns,
    getSingleDesign,
    updateDesign,
    deleteDesign
} = require('../controllers/designController');

const authMiddleware = require('../Middleware/authMiddleware');
const adminMiddleware = require('../Middleware/adminMiddleware');

// ADD DESIGN
router.post('/', authMiddleware, adminMiddleware, createDesign);

// GET ALL DESIGNS
router.get('/', getAllDesigns);

// GET SINGLE DESIGN
router.get('/:id', getSingleDesign);

// UPDATE DESIGN
router.put('/:id', authMiddleware, adminMiddleware, updateDesign);

// DELETE DESIGN
router.delete('/:id', authMiddleware, adminMiddleware, deleteDesign);

module.exports = router;
