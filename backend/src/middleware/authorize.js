const { forbidden } = require('../utils/response');

/**
 * Middleware factory: restrict route to specific roles.
 * @param  {...string} roles - e.g. 'ADMIN', 'VENDOR', 'CUSTOMER'
 */
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return forbidden(res, 'Not authenticated');
  }
  if (!roles.includes(req.user.role)) {
    return forbidden(res, `Access denied. Required role: ${roles.join(' or ')}`);
  }
  next();
};

module.exports = { authorize };
