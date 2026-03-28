const jwt = require('jsonwebtoken');

const SECRET  = process.env.JWT_SECRET  || 'changeme';
const EXPIRES = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Sign a JWT with the given payload.
 * @param {object} payload - { id, role }
 */
const signToken = (payload) =>
  jwt.sign(payload, SECRET, { expiresIn: EXPIRES });

/**
 * Verify a JWT and return the decoded payload.
 * Throws if invalid / expired.
 */
const verifyToken = (token) => jwt.verify(token, SECRET);

module.exports = { signToken, verifyToken };
