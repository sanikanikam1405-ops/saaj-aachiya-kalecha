
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error('ADMIN_EMAIL or ADMIN_PASSWORD missing in .env');
        }

        if (password.length < 8) {
            throw new Error('Admin password must be at least 8 characters');
        }

        const existingAdmin = await User.findOne({
            role: 'admin'
        });

        if (existingAdmin) {
            console.log('Admin account already exists.');
            return;
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new Error('This email already belongs to another user.');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            fullName: 'Project Admin',
            email,
            mobile: '9999999999',
            password: hashedPassword,
            address: 'Admin Office',
            role: 'admin'
        });

        console.log('Admin Account Created Successfully!');

    } catch (error) {
        console.error('Admin Creation Error:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
