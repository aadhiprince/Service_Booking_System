const svc = require('./reviews.service');
const R   = require('../../utils/response');

const createReview = async (req, res, next) => {
  try {
    const data = await svc.createReview(req.user.id, req.body);
    return R.created(res, data, 'Review submitted');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const getVendorReviews = async (req, res, next) => {
  try {
    const data = await svc.getVendorReviews(req.params.vendorId);
    return R.success(res, data);
  } catch (err) { next(err); }
};

module.exports = { createReview, getVendorReviews };
