const svc = require("./services.service");
const R = require("../../utils/response");

const createService = async (req, res, next) => {
  try {
    const data = await svc.createService(req.user.id, req.body);
    return R.created(res, data, "Service created");
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const listServices = async (req, res, next) => {
  try {
    const data = await svc.listServices(req.query);
    return R.success(res, data);
  } catch (err) {
    next(err);
  }
};

const getServiceById = async (req, res, next) => {
  try {
    const data = await svc.getServiceById(req.params.id);
    return R.success(res, data);
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const getMyServices = async (req, res, next) => {
  try {
    const data = await svc.getMyServices(req.user.id);
    return R.success(res, data);
  } catch (err) {
    next(err);
  }
};

const updateService = async (req, res, next) => {
  try {
    const data = await svc.updateService(req.params.id, req.user.id, req.body);
    return R.success(res, data, "Service updated");
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const disableService = async (req, res, next) => {
  try {
    const data = await svc.disableService(req.params.id, req.user.id);
    return R.success(res, data, "Service disabled");
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const enableService = async (req, res, next) => {
  try {
    const data = await svc.enableService(req.params.id, req.user.id);
    return R.success(res, data, "Service enabled");
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

module.exports = {
  createService,
  listServices,
  getServiceById,
  getMyServices,
  updateService,
  disableService,
  enableService,
};
