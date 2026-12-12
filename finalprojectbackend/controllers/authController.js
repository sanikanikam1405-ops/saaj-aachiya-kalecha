
const User = require('../models/User');
const TokenBlacklist = require('../models/TokenBlacklist');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ======================================
// JWT TOKEN GENERATOR
// ======================================

const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is missing in .env');
    }

    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1d'
        }
    );
};

// ======================================
// 1. USER REGISTRATION
// ======================================

const register = async (req, res) => {
    try {
        const {
            fullName,
            email,
            mobile,
            password,
            confirmPassword,
            address
        } = req.body;

        if (!fullName || !email || !mobile ||
            !password || !confirmPassword || !address) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            fullName: fullName.trim(),
            email: normalizedEmail,
            mobile: mobile.trim(),
            password: hashedPassword,
            address: address.trim(),
            role: 'user'
        });

        return res.status(201).json({
            success: true,
            message: 'Registration Successful!',
            user: {
                id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                mobile: newUser.mobile,
                address: newUser.address,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('Registration Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Registration Failed'
        });
    }
};

// ======================================
// 2. USER LOGIN
// ======================================

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and Password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: 'Login Successful!',
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                mobile: user.mobile,
                address: user.address,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Login Failed'
        });
    }
};

// ======================================
// 3. GET USER PROFILE
// ======================================

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile fetched successfully',
            user
        });

    } catch (error) {
        console.error('Profile Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch profile'
        });
    }
};

// ======================================
// 4. UPDATE USER PROFILE
// ======================================

const updateProfile = async (req, res) => {
    try {
        const { fullName, mobile, address } = req.body;

        if (
            fullName === undefined &&
            mobile === undefined &&
            address === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one field to update'
            });
        }

        const updateData = {};

        if (fullName !== undefined) {
            if (typeof fullName !== 'string' || !fullName.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid full name'
                });
            }

            updateData.fullName = fullName.trim();
        }

        if (mobile !== undefined) {
            if (typeof mobile !== 'string' || !mobile.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid mobile number'
                });
            }

            updateData.mobile = mobile.trim();
        }

        if (address !== undefined) {
            if (typeof address !== 'string' || !address.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid address'
                });
            }

            updateData.address = address.trim();
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile Updated Successfully!',
            user
        });

    } catch (error) {
        console.error('Update Profile Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Profile Update Failed'
        });
    }
};

// ======================================
// 5. CHANGE PASSWORD
// ======================================

const changePassword = async (req, res) => {
    try {
        const {
            oldPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (!oldPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'All password fields are required'
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'New passwords do not match'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters'
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const isMatch = await bcrypt.compare(
            oldPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Old password is incorrect'
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password Changed Successfully!'
        });

    } catch (error) {
        console.error('Change Password Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Password Change Failed'
        });
    }
};

// ======================================
// 6. USER LOGOUT
// ======================================

const logout = async (req, res) => {
    try {
        const token = req.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token not found'
            });
        }

        const decoded = jwt.decode(token);

        if (!decoded || !decoded.exp) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Token'
            });
        }

        await TokenBlacklist.updateOne(
            { token },
            {
                $setOnInsert: {
                    token,
                    expiresAt: new Date(decoded.exp * 1000)
                }
            },
            { upsert: true }
        );

        return res.status(200).json({
            success: true,
            message: 'Logout Successful!'
        });

    } catch (error) {
        console.error('Logout Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Logout Failed'
        });
    }
};

// ======================================
// 7. ADMIN LOGIN
// ======================================

const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and Password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const admin = await User.findOne({
            email: normalizedEmail,
            role: 'admin'
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Admin Credentials'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Admin Credentials'
            });
        }
const login = async (req, res) => {
    try {
        const { fullName, password } = req.body;

        if (!fullName || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name and Password are required'
            });
        }

        const namePattern = new RegExp(
            '^' + fullName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$',
            'i'
        );

        const matchingUsers = await User.find({
            fullName: namePattern
        });

        let user = null;

        for (const candidate of matchingUsers) {
            if (await bcrypt.compare(password, candidate.password)) {
                user = candidate;
                break;
            }
        }

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid name or password'
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: 'Login Successful!',
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                mobile: user.mobile,
                address: user.address,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Login Failed'
        });
    }
};
        const token = generateToken(admin);

        return res.status(200).json({
            success: true,
            message: 'Admin Login Successful!',
            token,
            admin: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error('Admin Login Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Admin Login Failed'
        });
    }
};

// ======================================
// EXPORT ALL FUNCTIONS
// ======================================

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    changePassword,
    logout,
    adminLogin
};
