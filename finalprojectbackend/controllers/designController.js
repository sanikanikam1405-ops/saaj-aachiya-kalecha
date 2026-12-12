
const Design = require('../models/Design');

// ADD NEW DESIGN
exports.createDesign = async (req, res) => {
    try {
        const { designName, category, description, price, image } = req.body;

        if (!designName || !category || price === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Design Name, Category and Price are required'
            });
        }

        const design = await Design.create({
            designName,
            category,
            description,
            price,
            image
        });

        res.status(201).json({
            success: true,
            message: 'Design Created Successfully',
            design
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL DESIGNS
exports.getAllDesigns = async (req, res) => {
    try {
        const designs = await Design.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: designs.length,
            designs
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE DESIGN
exports.getSingleDesign = async (req, res) => {
    try {
        const design = await Design.findById(req.params.id);

        if (!design) {
            return res.status(404).json({
                success: false,
                message: 'Design Not Found'
            });
        }

        res.status(200).json({
            success: true,
            design
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE DESIGN
exports.updateDesign = async (req, res) => {
    try {
        const allowedFields = [
            'designName',
            'category',
            'description',
            'price',
            'image',
            'status'
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const design = await Design.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!design) {
            return res.status(404).json({
                success: false,
                message: 'Design Not Found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Design Updated Successfully',
            design
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE DESIGN
exports.deleteDesign = async (req, res) => {
    try {
        const design = await Design.findByIdAndDelete(req.params.id);

        if (!design) {
            return res.status(404).json({
                success: false,
                message: 'Design Not Found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Design Deleted Successfully'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
