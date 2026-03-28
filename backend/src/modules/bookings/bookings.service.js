const { v4: uuidv4 } = require('uuid');
const pool = require('../../config/database');

/**
 * Create a Booking (Transactionally checking slot + creating)
 */
const createBooking = async (customerId, { serviceId, bookingDate, timeSlot, amount }) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Get vendor_id from service
    const [svcs] = await conn.execute('SELECT vendor_id FROM services WHERE id = ?', [serviceId]);
    if (svcs.length === 0) throw { status: 404, message: 'Service not found' };
    const vendorId = svcs[0].vendor_id;

    // 2. Check if slot already taken
    const [existing] = await conn.execute(
      "SELECT id FROM bookings WHERE service_id = ? AND booking_date = ? AND time_slot = ? AND status NOT IN ('REJECTED', 'CANCELLED')",
      [serviceId, bookingDate, timeSlot]
    );

    if (existing.length > 0) {
      throw { status: 400, message: 'This time slot is already booked' };
    }

    // 3. Create booking
    const id = uuidv4();
    const rate = parseFloat(process.env.COMMISSION_RATE || 0.10);
    const commission = amount * rate;
    const vendorEarning = amount - commission;

    await conn.execute(
      `INSERT INTO bookings 
        (id, customer_id, vendor_id, service_id, booking_date, time_slot, booking_amount, commission_amount, vendor_earning, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, customerId, vendorId, serviceId, bookingDate, timeSlot, amount, commission, vendorEarning, 'PENDING']
    );

    await conn.commit();
    return { id, status: 'PENDING' };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Get My Bookings (Role aware)
 */
const getMyBookings = async (userId, role) => {
  let sql = `
    SELECT 
      b.*, 
      s.title as service_title, 
      u.name as other_party_name 
    FROM bookings b
    JOIN services s ON b.service_id = s.id
    JOIN users u ON u.id = (CASE WHEN b.customer_id = ? THEN b.vendor_id ELSE b.customer_id END)
  `;

  if (role === 'CUSTOMER') {
    sql += ' WHERE b.customer_id = ?';
  } else {
    sql += ' WHERE b.vendor_id = ?';
  }

  sql += ' ORDER BY b.created_at DESC';

  const [rows] = await pool.execute(sql, [userId, userId]);
  return rows;
};

/**
 * Update Booking Status
 */
const updateBookingStatus = async (bookingId, userId, role, newStatus) => {
  let sql = 'UPDATE bookings SET status = ? WHERE id = ?';
  const params = [newStatus, bookingId];

  if (role === 'VENDOR') {
    sql += ' AND vendor_id = ?';
    params.push(userId);
  } else {
    sql += ' AND customer_id = ?';
    params.push(userId);
  }

  const [res] = await pool.execute(sql, params);
  if (res.affectedRows === 0) throw { status: 404, message: 'Booking not found or unauthorized' };
  return { id: bookingId, status: newStatus };
};

/**
 * Cancel Booking (Customer only)
 */
const cancelBooking = async (bookingId, customerId) => {
  const [res] = await pool.execute(
    "UPDATE bookings SET status = 'CANCELLED' WHERE id = ? AND customer_id = ? AND status = 'PENDING'",
    [bookingId, customerId]
  );
  if (res.affectedRows === 0) throw { status: 404, message: 'Booking not found or cannot be cancelled' };
  return { id: bookingId, status: 'CANCELLED' };
};

module.exports = { createBooking, getMyBookings, updateBookingStatus, cancelBooking };
