const { v4: uuidv4 } = require('uuid');
const pool = require('../../config/database');

/** 
 * POST /payments — initiate with Raw SQL
 */
const createPayment = async (customerId, { bookingId, paymentMethod = 'ONLINE' }) => {
  const [bookings] = await pool.execute(
    'SELECT booking_amount, status FROM bookings WHERE id = ? AND customer_id = ?',
    [bookingId, customerId]
  );
  const booking = bookings[0];

  if (!booking) throw { status: 404, message: 'Booking not found' };
  if (!['PENDING', 'ACCEPTED'].includes(booking.status)) {
    throw { status: 400, message: 'Payment not allowed for this booking status' };
  }

  const [existing] = await pool.execute('SELECT id FROM payments WHERE booking_id = ? AND payment_status = "SUCCESS"', [bookingId]);
  if (existing.length > 0) throw { status: 409, message: 'Payment already completed' };

  const id = uuidv4();
  await pool.execute(
    'INSERT INTO payments (id, booking_id, amount, payment_status, payment_method) VALUES (?, ?, ?, ?, ?)',
    [id, bookingId, booking.booking_amount, 'INITIATED', paymentMethod]
  );

  return { id, bookingId, amount: booking.booking_amount };
};

/** 
 * POST /payments/:id/confirm 
 */
const confirmPayment = async (paymentId, customerId) => {
  const [payments] = await pool.execute(`
    SELECT p.*, b.customer_id 
    FROM payments p 
    JOIN bookings b ON p.booking_id = b.id 
    WHERE p.id = ?`, [paymentId]);

  const payment = payments[0];
  if (!payment) throw { status: 404, message: 'Payment not found' };
  if (payment.customer_id !== customerId) throw { status: 403, message: 'Access denied' };
  if (payment.payment_status === 'SUCCESS') throw { status: 400, message: 'Already paid' };

  await pool.execute('UPDATE payments SET payment_status = "SUCCESS" WHERE id = ?', [paymentId]);
  return { id: paymentId, status: 'SUCCESS' };
};

/** 
 * GET /payments/my 
 */
const getMyPayments = async (customerId) => {
  const [rows] = await pool.execute(`
    SELECT p.*, b.booking_date 
    FROM payments p
    JOIN bookings b ON p.booking_id = b.id
    WHERE b.customer_id = ? 
    ORDER BY p.created_at DESC`, [customerId]);
  return rows;
};

module.exports = { createPayment, confirmPayment, getMyPayments };
