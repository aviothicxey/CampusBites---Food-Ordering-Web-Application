const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const passport = require('passport');
const configurePassport = require('./config/passport');
const authRoutes = require('./routes/auth.route');
const outletRoutes = require('./routes/outlet.route');
const cartRoutes = require('./routes/cart.route');
const menuRoutes = require('./routes/menu.route');
const orderRoutes = require('./routes/order.route');
const adminRoutes = require('./routes/admin.route');
const errorHandler = require('./middlewares/error.middleware');

const app = express();

configurePassport();

app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// FIX: Support multiple origins and proper CORS for Google OAuth redirect
const allowedOrigins = [
    process.env.CLIENT_URL || 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173'
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, Postman, curl)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(passport.initialize());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/outlets', outletRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/order', orderRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => res.json({ success: true, message: 'CampusBites API is running 🍽️' }));

// 404
app.use('*', (req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` }));

app.use(errorHandler);

module.exports = app;
