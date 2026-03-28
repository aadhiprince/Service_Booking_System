const pool = require('../../config/database');

/** 
 * GET /admin/dashboard — Aggregation with RAW SQL
 */
const getDashboard = async () => {
  try {
    const [uRows] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role IN ('CUSTOMER', 'VENDOR')");
    const [avRows] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'VENDOR' AND status = 'ACTIVE'");
    const [pvRows] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'VENDOR' AND status = 'PENDING'");
    const [tbRows] = await pool.query("SELECT COUNT(*) as count FROM bookings");
    const [revRows] = await pool.query(`
      SELECT 
        COUNT(*) AS count,
        COALESCE(SUM(booking_amount), 0) AS totalRevenue,
        COALESCE(SUM(commission_amount), 0) AS totalCommission,
        COALESCE(SUM(vendor_earning), 0) AS totalVendorEarning
      FROM bookings 
      WHERE status = 'COMPLETED'
    `);

    const [abRows] = await pool.query("SELECT COUNT(*) as count FROM bookings WHERE status IN ('PENDING', 'ACCEPTED')");
    const [tsRows] = await pool.query("SELECT COUNT(*) as count FROM services WHERE is_active = 1");

    // NEW: Get 10 most recent completed jobs for the audit tray
    const [recentJobs] = await pool.query(`
      SELECT 
        b.id, b.booking_date, b.booking_amount, b.commission_amount,
        s.title as service_title,
        uc.name as customer_name,
        uv.name as vendor_name
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      JOIN users uc ON b.customer_id = uc.id
      JOIN users uv ON b.vendor_id = uv.id
      WHERE b.status = 'COMPLETED'
      ORDER BY b.created_at DESC
      LIMIT 10
    `);

    // Guard against MySQL results format if they behave unexpectedly in specific envs
    const getVal = (rowArr, prop) => (rowArr && rowArr[0] && rowArr[0][prop] !== undefined) ? rowArr[0][prop] : 0;

    return {
      totalUsers:     getVal(uRows, 'count'),
      activeVendors:  getVal(avRows, 'count'),
      pendingVendors: getVal(pvRows, 'count'),
      totalBookings:  getVal(tbRows, 'count'),
      activeBookings: getVal(abRows, 'count'),
      totalServices:  getVal(tsRows, 'count'),
      totalRevenue:       parseFloat(getVal(revRows, 'totalRevenue')),
      totalCommission:    parseFloat(getVal(revRows, 'totalCommission')),
      totalVendorEarning: parseFloat(getVal(revRows, 'totalVendorEarning')),
      totalCompleted:     getVal(revRows, 'count'),
      recentCompleted:    recentJobs || [],
    };
  } catch (err) {
    console.error('📊 [Admin Dashboard] Query Error:', err.message);
    throw err;
  }
};

/** 
 * GET /admin/vendors — RAW SQL list with status filter
 */
const listVendors = async (status) => {
  let query = "SELECT id, name, email, status, created_at FROM users WHERE role = 'VENDOR'";
  const params = [];

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  const [rows] = await pool.execute(query, params);
  return rows;
};

/** 
 * PATCH /admin/vendors/:id/approve 
 */
const approveVendor = async (id) => {
  const [update] = await pool.execute(
    "UPDATE users SET status = 'ACTIVE' WHERE id = ? AND role = 'VENDOR' AND status != 'ACTIVE'",
    [id]
  );
  if (update.affectedRows === 0) throw { status: 404, message: 'Vendor not found or already approved' };
  return { id, status: 'ACTIVE' };
};

/** 
 * PATCH /admin/vendors/:id/suspend 
 */
const suspendVendor = async (id) => {
  await pool.execute("UPDATE users SET status = 'SUSPENDED' WHERE id = ? AND role = 'VENDOR'", [id]);
  return { id, status: 'SUSPENDED' };
};

/** 
 * GET /admin/users — all customers
 */
const listUsers = async () => {
  const [rows] = await pool.execute("SELECT id, name, email, role, status, created_at FROM users WHERE role = 'CUSTOMER'");
  return rows;
};

const { v4: uuidv4 } = require('uuid');

/**
 * POST /admin/categories
 */
const createCategory = async ({ name, description }) => {
  const id = uuidv4();
  await pool.execute(
    'INSERT INTO categories (id, name, description) VALUES (?, ?, ?)',
    [id, name, description || '']
  );
  return { id, name };
};

module.exports = { getDashboard, listVendors, approveVendor, suspendVendor, listUsers, createCategory };
