const { Router } = require('express');
const ctrl = require('./payments.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize }    = require('../../middleware/authorize');

const router = Router();

router.use(authenticate);

// GET  /api/payments/my
router.get('/my',      authorize('CUSTOMER'), ctrl.getMyPayments);

// POST /api/payments
router.post('/',       authorize('CUSTOMER'), ctrl.createPayment);

// POST /api/payments/:id/confirm  (simulate payment gateway callback)
router.post('/:id/confirm', authorize('CUSTOMER'), ctrl.confirmPayment);

module.exports = router;
