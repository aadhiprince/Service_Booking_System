const bcrypt        = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const pool          = require('../../config/database');
const { signToken } = require('../../utils/jwt');

const SALT_ROUNDS = 10;

/**
 * Register a CUSTOMER — using Raw SQL
 */
const registerCustomer = async ({ name, email, password }) => {
  // Check if email exists
  const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) throw { status: 409, message: 'Email already registered' };

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const id     = uuidv4();

  await pool.execute(
    'INSERT INTO users (id, name, email, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
    [id, name, email, hashed, 'CUSTOMER', 'ACTIVE']
  );

  const token = signToken({ id, role: 'CUSTOMER' });
  return { token, user: { id, name, email, role: 'CUSTOMER', status: 'ACTIVE' } };
};

/**
 * Register a VENDOR — using Raw SQL (status = PENDING)
 */
const registerVendor = async ({ name, email, password }) => {
  const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) throw { status: 409, message: 'Email already registered' };

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const id     = uuidv4();

  await pool.execute(
    'INSERT INTO users (id, name, email, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
    [id, name, email, hashed, 'VENDOR', 'PENDING']
  );

  return { user: { id, name, email, role: 'VENDOR', status: 'PENDING' } };
};

/**
 * Register an ADMIN — One-time setup
 */
const registerAdmin = async ({ name, email, password }) => {
  const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) throw { status: 409, message: 'Email already registered' };

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const id     = uuidv4();

  await pool.execute(
    'INSERT INTO users (id, name, email, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
    [id, name, email, hashed, 'ADMIN', 'ACTIVE']
  );

  const token = signToken({ id, role: 'ADMIN' });
  return { token, user: { id, name, email, role: 'ADMIN', status: 'ACTIVE' } };
};

/**
 * Login (all roles) — using Raw SQL
 */
const login = async ({ email, password }) => {
  const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
  const user = users[0];

  if (!user) throw { status: 401, message: 'Invalid credentials' };

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw { status: 401, message: 'Invalid credentials' };

  if (user.status === 'SUSPENDED') {
    throw { status: 403, message: 'Account suspended. Contact support.' };
  }

  if (user.status === 'PENDING') {
    throw { status: 403, message: 'Your account is pending admin approval. Please wait.' };
  }

  const token = signToken({ id: user.id, role: user.role });
  return { 
    token, 
    user: { 
      id: user.id, 
      name: user.name, 
      email: user.email, 
      role: user.role, 
      status: user.status 
    } 
  };
};

module.exports = { registerCustomer, registerVendor, registerAdmin, login };
