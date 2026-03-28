const { Router } = require('express');
const ctrl = require('./bookings.controller');
const { authenticate }  = require('../../middleware/auth');
const { authorize }     = require('../../middleware/authorize');
const { validate }      = require('../../middleware/validate');
const { createBookingSchema, updateStatusSchema } = require('./bookings.validation');

const router = Router();

// All booking routes require authentication
router.use(authenticate);

// GET  /api/bookings             — my bookings (customer or vendor)
router.get('/', ctrl.getMyBookings);

// GET  /api/bookings/:id
router.get('/:id', ctrl.getBookingById);

// POST /api/bookings             — customer creates booking
router.post('/', authorize('CUSTOMER'), validate(createBookingSchema), ctrl.createBooking);

// PATCH /api/bookings/:id/status — vendor accept / reject
router.patch('/:id/status', authorize('VENDOR'), validate(updateStatusSchema), ctrl.updateBookingStatus);

// PATCH /api/bookings/:id/complete — vendor completes
router.patch('/:id/complete', authorize('VENDOR'), ctrl.completeBooking);

// PATCH /api/bookings/:id/cancel — customer cancels
router.patch('/:id/cancel', authorize('CUSTOMER'), ctrl.cancelBooking);

module.exports = router;
