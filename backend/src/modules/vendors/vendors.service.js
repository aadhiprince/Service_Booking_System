const pool = require('../../config/database');

const listVendors = async (status) => {
  const query = status 
    ? "SELECT id, name, email, status, created_at FROM users WHERE role = 'VENDOR' AND status = ?"
    : "SELECT id, name, email, status, created_at FROM users WHERE role = 'VENDOR'";
  
  const [rows] = await pool.execute(query, status ? [status] : []);
  return rows;
};

const getVendorById = async (id) => {
  const [rows] = await pool.execute(
    "SELECT id, name, email, status, created_at FROM users WHERE id = ? AND role = 'VENDOR'",
    [id]
  );
  if (rows.length === 0) throw { status: 404, message: 'Vendor not found' };
  return rows[0];
};

module.exports = { listVendors, getVendorById };
