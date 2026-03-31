const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const errorHandler = require('./middleware/errorHandler');

// ── Route Imports ──────────────────────────────────────────
const authRoutes     = require('./modules/auth/auth.routes');
const vendorRoutes   = require('./modules/vendors/vendors.routes');
const serviceRoutes  = require('./modules/services/services.routes');
const bookingRoutes  = require('./modules/bookings/bookings.routes');
const paymentRoutes  = require('./modules/payments/payments.routes');
const reviewRoutes   = require('./modules/reviews/reviews.routes');
const adminRoutes    = require('./modules/admin/admin.routes');
const categoryRoutes = require('./modules/categories/categories.routes');
const aiRoutes       = require('./modules/ai/ai.routes');

const app = express();

// ── Global Middleware ──────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: (process.env.FRONTEND_URL || 'http://localhost:4200').replace(/\/$/, ''),
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health Check ───────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
);

// ── API Routes ─────────────────────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/vendors',    vendorRoutes);
app.use('/api/services',   serviceRoutes);
app.use('/api/bookings',   bookingRoutes);
app.use('/api/payments',   paymentRoutes);
app.use('/api/reviews',    reviewRoutes);
app.use('/api/admin',      adminRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/ai',         aiRoutes);

// ── 404 ────────────────────────────────────────────────────
app.use((_req, res) =>
  res.status(404).json({ success: false, message: 'Route not found' })
);

// ── Global Error Handler ───────────────────────────────────
app.use(errorHandler);

module.exports = app;
