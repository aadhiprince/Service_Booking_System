const { v4: uuidv4 } = require('uuid');
const pool = require('../../config/database');

/** 
 * POST /reviews — Raw SQL logic 
 */
const createReview = async (customerId, { bookingId, rating, comment }) => {
  const [bookings] = await pool.execute(
    'SELECT status FROM bookings WHERE id = ? AND customer_id = ?',
    [bookingId, customerId]
  );
  const booking = bookings[0];

  if (!booking) throw { status: 404, message: 'Booking not found' };
  if (booking.status !== 'COMPLETED') throw { status: 400, message: 'Booking not completed' };

  const [existing] = await pool.execute('SELECT id FROM reviews WHERE booking_id = ?', [bookingId]);
  if (existing.length > 0) throw { status: 409, message: 'Already reviewed' };

  const id = uuidv4();
  await pool.execute(
    'INSERT INTO reviews (id, booking_id, rating, comment) VALUES (?, ?, ?, ?)',
    [id, bookingId, rating, comment]
  );
  return { id, rating, comment };
};

/** 
 * GET /reviews/vendor/:vendorId 
 */
const getVendorReviews = async (vendorId) => {
  const sql = `
    SELECT r.*, b.booking_date, u.name as customer_name
    FROM reviews r
    JOIN bookings b ON r.booking_id = b.id
    JOIN users u ON b.customer_id = u.id
    WHERE b.vendor_id = ? 
    ORDER BY r.created_at DESC`;

  const [rows] = await pool.execute(sql, [vendorId]);
  return rows;
};

module.exports = { createReview, getVendorReviews };
