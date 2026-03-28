const { Router } = require('express');
const ctrl = require('./vendors.controller');

const router = Router();

router.get('/',    ctrl.listVendors);
router.get('/:id', ctrl.getVendorById);

module.exports = router;
