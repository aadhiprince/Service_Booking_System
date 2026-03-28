const { Router } = require('express');
const ctrl = require('./reviews.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize }    = require('../../middleware/authorize');

const router = Router();

// GET /api/reviews/vendor/:vendorId — public
router.get('/vendor/:vendorId', ctrl.getVendorReviews);

// POST /api/reviews — customer only
router.post('/', authenticate, authorize('CUSTOMER'), ctrl.createReview);

module.exports = router;
