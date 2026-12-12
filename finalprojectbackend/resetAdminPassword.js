
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const resetAdminPassword = async () => {
    try {
        // Check environment variables
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error(
                'ADMIN_EMAIL and ADMIN_PASSWORD missing in .env'
            );
        }

        if (password.length < 12) {
            throw new Error(
                'Admin password must be at least 12 characters'
            );
        }

        // Connect MongoDB
        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB Connected Successfully!');

        const normalizedEmail = email.trim().toLowerCase();

        // Find Admin
        const admin = await User.findOne({
            email: normalizedEmail,
            role: 'admin'
        });

        console.log('Admin Found:', !!admin);

        if (!admin) {
            throw new Error(
                'Admin not found. Check ADMIN_EMAIL and role in MongoDB.'
            );
        }

        console.log('Admin Email:', admin.email);
        console.log('Admin Role:', admin.role);

        // Hash New Password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Update Password
        admin.password = hashedPassword;

        await admin.save();

        // Verify Password
        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            throw new Error('Password verification failed');
        }

        console.log('Password Verification:', isMatch);
        console.log('Admin Password Reset Successfully!');

    } catch (error) {
        console.error('Admin Password Reset Error:', error.message);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        console.log('MongoDB Disconnected');
    }
};

resetAdminPassword();
