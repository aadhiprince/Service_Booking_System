const svc = require('./payments.service');
const R   = require('../../utils/response');

const createPayment = async (req, res, next) => {
  try {
    const data = await svc.createPayment(req.user.id, req.body);
    return R.created(res, data, 'Payment initiated');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const confirmPayment = async (req, res, next) => {
  try {
    const data = await svc.confirmPayment(req.params.id, req.user.id);
    return R.success(res, data, 'Payment confirmed successfully');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const getMyPayments = async (req, res, next) => {
  try {
    const data = await svc.getMyPayments(req.user.id);
    return R.success(res, data);
  } catch (err) { next(err); }
};

module.exports = { createPayment, confirmPayment, getMyPayments };
