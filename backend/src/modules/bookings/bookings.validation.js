const Joi = require('joi');

const createBookingSchema = Joi.object({
  serviceId:   Joi.string().uuid().required(),
  bookingDate: Joi.date().iso().required(),
  timeSlot:    Joi.string().required(),
  amount:      Joi.number().min(0).optional(),
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED').required(),
});

module.exports = { createBookingSchema, updateStatusSchema };
