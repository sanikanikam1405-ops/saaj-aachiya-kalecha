
const jwt = require('jsonwebtoken');
const TokenBlacklist = require('../models/TokenBlacklist');

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access Denied. Please Login.'
            });
        }

        const token = authHeader.split(' ')[1];

        // Check blacklisted token
        const blacklistedToken = await TokenBlacklist.findOne({
            token: token
        });

        if (blacklistedToken) {
            return res.status(401).json({
                success: false,
                message: 'Token has been logged out. Please Login again.'
            });
        }

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;
        req.token = token;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or Expired Token'
        });
    }
};

module.exports = authMiddleware;
