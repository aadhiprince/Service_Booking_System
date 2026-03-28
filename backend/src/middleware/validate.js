const { badRequest } = require('../utils/response');

/**
 * Middleware factory: validate request body against a Joi schema.
 * @param {object} schema - Joi schema object
 */
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map((d) => d.message.replace(/"/g, ''));
    return badRequest(res, 'Validation failed', errors);
  }
  next();
};

/**
 * Validate query params
 */
const validateQuery = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.query, { abortEarly: false });
  if (error) {
    const errors = error.details.map((d) => d.message.replace(/"/g, ''));
    return badRequest(res, 'Invalid query parameters', errors);
  }
  next();
};

module.exports = { validate, validateQuery };
