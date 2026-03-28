const { Router } = require('express');
const ctrl = require('./admin.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize }    = require('../../middleware/authorize');

const router = Router();
const isAdmin = [authenticate, authorize('ADMIN')];

// GET  /api/admin/dashboard
router.get('/dashboard',            ...isAdmin, ctrl.getDashboard);

// GET  /api/admin/vendors
router.get('/vendors',              ...isAdmin, ctrl.listVendors);

// PATCH /api/admin/vendors/:id/approve
router.patch('/vendors/:id/approve', ...isAdmin, ctrl.approveVendor);

// PATCH /api/admin/vendors/:id/suspend
router.patch('/vendors/:id/suspend', ...isAdmin, ctrl.suspendVendor);

// GET  /api/admin/users
router.get('/users',                ...isAdmin, ctrl.listUsers);

// POST /api/admin/categories
router.post('/categories',           ...isAdmin, ctrl.createCategory);

module.exports = router;
