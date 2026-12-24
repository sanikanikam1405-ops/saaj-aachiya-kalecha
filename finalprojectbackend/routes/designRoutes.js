
const express = require('express');
const router = express.Router();

const {
    createDesign,
    getAllDesigns,
    getSingleDesign,
    updateDesign,
    deleteDesign
} = require('../controllers/designController');

const authmiddleware = require('../middleware/authmiddleware');
const adminmiddleware = require('../middleware/adminmiddleware');

// ADD DESIGN
router.post('/', authmiddleware, adminmiddleware, createDesign);

// GET ALL DESIGNS
router.get('/', getAllDesigns);

// GET SINGLE DESIGN
router.get('/:id', getSingleDesign);

// UPDATE DESIGN
router.put('/:id', authmiddleware, adminmiddleware, updateDesign);

// DELETE DESIGN
router.delete('/:id', authmiddleware, adminmiddleware, deleteDesign);

module.exports = router;
