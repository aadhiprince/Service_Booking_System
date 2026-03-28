const Joi = require('joi');

const createServiceSchema = Joi.object({
  categoryId:       Joi.string().uuid().required(),
  title:            Joi.string().min(3).max(200).required(),
  description:      Joi.string().max(2000).optional().allow(''),
  price:            Joi.number().min(1).required(),
  durationMinutes:  Joi.number().min(1).optional(),
});

const updateServiceSchema = Joi.object({
  categoryId:  Joi.string().uuid().optional(),
  title:       Joi.string().min(3).max(200).optional(),
  description: Joi.string().max(2000).optional().allow(''),
  price:       Joi.number().min(1).optional(),
}).min(1);

module.exports = { createServiceSchema, updateServiceSchema };
