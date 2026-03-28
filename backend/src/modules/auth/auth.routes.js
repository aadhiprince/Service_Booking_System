const { Router } = require('express');
const ctrl   = require('./auth.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const { registerSchema, registerVendorSchema, loginSchema } = require('./auth.validation');

const router = Router();

// POST /api/auth/register
router.post('/register',        validate(registerSchema),       ctrl.registerCustomer);

// POST /api/auth/register-vendor
router.post('/register-vendor', validate(registerVendorSchema), ctrl.registerVendor);

// POST /api/auth/register-premium-admin (USE ONCE TO CREATE FIRST ADMIN)
router.post('/register-premium-admin', validate(registerSchema), ctrl.registerAdmin);

// POST /api/auth/login
router.post('/login',           validate(loginSchema),          ctrl.login);

// GET  /api/auth/me  (protected)
router.get('/me', authenticate, ctrl.me);

module.exports = router;
