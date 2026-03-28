const svc = require('./vendors.service');
const R   = require('../../utils/response');

const listVendors = async (req, res, next) => {
  try {
    const data = await svc.listVendors(req.query.status);
    return R.success(res, data);
  } catch (err) { next(err); }
};

const getVendorById = async (req, res, next) => {
  try {
    const data = await svc.getVendorById(req.params.id);
    return R.success(res, data);
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

module.exports = { listVendors, getVendorById };
