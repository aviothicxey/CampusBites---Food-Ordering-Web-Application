const User = require('../models/user.model');
const bcrypt = require('bcrypt');
const { signToken } = require('../utils/jwt');

async function signUp(req, res) {
    const { name, email, phone, password } = req.body;
    try {
        const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User already exists with this email or phone.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, phone, password: hashedPassword, isGoogleAuth: false });

        return res.status(201).json({
            success: true,
            message: 'User created successfully',
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role }
        });
    } catch (err) {
        console.error("Signup Error:", err);
        // FIX: Handle duplicate key error clearly
        if (err.code === 11000) {
            const field = Object.keys(err.keyValue)[0];
            return res.status(400).json({ success: false, message: `${field} is already registered.` });
        }
        return res.status(500).json({ success: false, message: 'Signup failed, please try again' });
    }
}

async function signIn(req, res) {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    try {
        if (!normalizedEmail || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(400).json({ success: false, message: 'No account found with this email.' });
        }
        if (user.isBlocked) {
            return res.status(403).json({ success: false, message: 'Account is blocked. Contact support.' });
        }
        // FIX: Better message when account is Google-only
        if (user.isGoogleAuth && !user.password) {
            return res.status(400).json({ success: false, message: 'This account uses Google login. Please sign in with Google.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Incorrect password.' });
        }

        const token = signToken({ id: user._id, email: user.email, role: user.role });
        return res.status(200).json({
            success: true,
            message: 'Signin successful',
            token,
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, pfp: user.pfp, isGoogleAuth: user.isGoogleAuth }
        });
    } catch (err) {
        console.error("Signin Error:", err);
        return res.status(500).json({ success: false, message: 'Signin failed, please try again' });
    }
}

// FIX: Redirect to frontend with token in URL instead of returning raw JSON
async function googleAuthSuccess(req, res) {
    const user = req.user;
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    if (!user) {
        return res.redirect(`${clientUrl}/login?error=google_failed`);
    }

    const token = signToken({ id: user._id, email: user.email, role: user.role });

    return res.redirect(
        `${clientUrl}/auth/callback?token=${token}&id=${user._id}&name=${encodeURIComponent(user.name)}&email=${encodeURIComponent(user.email)}&role=${user.role}&pfp=${encodeURIComponent(user.pfp || '')}`
    );
}

module.exports = { signUp, signIn, googleAuthSuccess };
