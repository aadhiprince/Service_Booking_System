const Joi = require('joi');

const registerSchema = Joi.object({
  name:     Joi.string().min(2).max(150).required(),
  email:    Joi.string().email().required(),
  password: Joi.string().min(6).max(100).required(),
  role:     Joi.string().optional()
});

const registerVendorSchema = Joi.object({
  name:     Joi.string().min(2).max(150).required(),
  email:    Joi.string().email().required(),
  password: Joi.string().min(6).max(100).required(),
  role:     Joi.string().optional()
});

const loginSchema = Joi.object({
  email:    Joi.string().email().required(),
  password: Joi.string().required(),
});

module.exports = { registerSchema, registerVendorSchema, loginSchema };
