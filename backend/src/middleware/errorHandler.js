/**
 * Global error handler for RAW MySQL implementation.
 */
const errorHandler = (err, req, res, _next) => {
  // Log the error for the developer
  if (process.env.NODE_ENV !== 'production') {
    console.error('❌ Error Details:', err);
  }

  // MySQL Unique Constraint Error (e.g., Email duplicate)
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Conflict: This record already exists.',
    });
  }

  // MySQL Foreign Key Error
  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(400).json({
      success: false,
      message: 'Database relationship violation.',
    });
  }

  // JWT / Auth errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }

  // Custom operational errors (manually thrown with status)
  if (err.status) {
    return res.status(err.status).json({
      success: false,
      message: err.message || 'Error occurred',
    });
  }

  // Fallback for unexpected system errors
  return res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
};

module.exports = errorHandler;
