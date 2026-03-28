const svc = require('./bookings.service');
const R   = require('../../utils/response');

const createBooking = async (req, res, next) => {
  try {
    const data = await svc.createBooking(req.user.id, req.body);
    return R.created(res, data, 'Booking created successfully');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const data = await svc.getMyBookings(req.user.id, req.user.role);
    return R.success(res, data);
  } catch (err) { next(err); }
};

const getBookingById = async (req, res, next) => {
  try {
    const data = await svc.getBookingById(req.params.id, req.user.id, req.user.role);
    return R.success(res, data);
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const data = await svc.updateBookingStatus(req.params.id, req.user.id, req.user.role, req.body.status);
    return R.success(res, data, `Booking ${req.body.status}`);
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const completeBooking = async (req, res, next) => {
  try {
    const data = await svc.completeBooking(req.params.id, req.user.id);
    return R.success(res, data, 'Booking marked as completed');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const data = await svc.cancelBooking(req.params.id, req.user.id);
    return R.success(res, data, 'Booking cancelled');
  } catch (err) {
    if (err.status) return R.error(res, err.message, err.status);
    next(err);
  }
};

module.exports = { createBooking, getMyBookings, getBookingById, updateBookingStatus, completeBooking, cancelBooking };
