
const adminMiddleware = (req, res, next) => {
    try {
        // Check user authentication
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Please Login First'
            });
        }

        // Check admin role
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access Denied. Admin Only!'
            });
        }

        next();

    } catch (error) {
        console.error('Admin Middleware Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Admin Authorization Failed'
        });
    }
};

module.exports = adminMiddleware;
