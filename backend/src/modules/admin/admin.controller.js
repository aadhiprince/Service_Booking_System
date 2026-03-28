const adminService = require('./admin.service');
const R = require('../../utils/response');

const getDashboard = async (req, res, next) => {
  try {
    console.log('📬 Admin Dashboard Request from:', req.user?.id);
    const data = await adminService.getDashboard();
    console.log('✅ Admin Data Fetched:', !!data);
    return R.success(res, data, 'Dashboard stats');
  } catch (err) {
    console.error('🔥 [Admin Controller] Error:', err);
    next(err);
  }
};

const listVendors = async (req, res, next) => {
  try {
    console.log('📬 Admin Vendor List Request, status:', req.query.status);
    const data = await adminService.listVendors(req.query.status);
    return R.success(res, data);
  } catch (err) {
    console.error('🔥 [Admin Controller] listVendors Error:', err);
    next(err);
  }
};

const approveVendor = async (req, res, next) => {
  try {
    const data = await adminService.approveVendor(req.params.id);
    return R.success(res, data, 'Vendor approved successfully');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const suspendVendor = async (req, res, next) => {
  try {
    const data = await adminService.suspendVendor(req.params.id);
    return R.success(res, data, 'Vendor suspended');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const listUsers = async (req, res, next) => {
  try {
    console.log('📬 Admin User List Request');
    const data = await adminService.listUsers();
    return R.success(res, data);
  } catch (err) {
    console.error('🔥 [Admin Controller] listUsers Error:', err);
    next(err);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return R.error(res, 'Category name is required', 400);

    const data = await adminService.createCategory({ name, description });
    return R.success(res, data, 'Category created successfully');
  } catch (err) {
    console.error('🔥 [Admin Controller] createCategory Error:', err);
    next(err);
  }
};

module.exports = { getDashboard, listVendors, approveVendor, suspendVendor, listUsers, createCategory };
