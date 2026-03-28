const authService = require('./auth.service');
const R = require('../../utils/response');

const registerCustomer = async (req, res, next) => {
  try {
    const data = await authService.registerCustomer(req.body);
    return R.created(res, data, 'Customer registered successfully');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const registerVendor = async (req, res, next) => {
  try {
    const data = await authService.registerVendor(req.body);
    return R.created(res, data, 'Vendor registered. Awaiting admin approval.');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const registerAdmin = async (req, res, next) => {
  try {
    const data = await authService.registerAdmin(req.body);
    return R.created(res, data, 'Admin registered successfully');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const data = await authService.login(req.body);
    return R.success(res, data, 'Login successful');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const me = (req, res) => {
  return R.success(res, { user: req.user }, 'Authenticated user');
};

module.exports = { registerCustomer, registerVendor, registerAdmin, login, me };
