// Central model associations file — import once in server startup
const User     = require('./User');
const Category = require('./Category');
const Service  = require('./Service');
const Booking  = require('./Booking');
const Payment  = require('./Payment');
const Review   = require('./Review');

// ── Users ↔ Services ──────────────────────────────────────
User.hasMany(Service, { foreignKey: 'vendorId',   as: 'services' });
Service.belongsTo(User, { foreignKey: 'vendorId', as: 'vendor' });

// ── Categories ↔ Services ─────────────────────────────────
Category.hasMany(Service,   { foreignKey: 'categoryId', as: 'services' });
Service.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// ── Users (customer) ↔ Bookings ───────────────────────────
User.hasMany(Booking,    { foreignKey: 'customerId', as: 'customerBookings' });
Booking.belongsTo(User,  { foreignKey: 'customerId', as: 'customer' });

// ── Users (vendor) ↔ Bookings ─────────────────────────────
User.hasMany(Booking,    { foreignKey: 'vendorId', as: 'vendorBookings' });
Booking.belongsTo(User,  { foreignKey: 'vendorId', as: 'vendor' });

// ── Services ↔ Bookings ───────────────────────────────────
Service.hasMany(Booking,    { foreignKey: 'serviceId' });
Booking.belongsTo(Service,  { foreignKey: 'serviceId', as: 'service' });

// ── Bookings ↔ Payments ───────────────────────────────────
Booking.hasOne(Payment,    { foreignKey: 'bookingId', as: 'payment' });
Payment.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

// ── Bookings ↔ Reviews ────────────────────────────────────
Booking.hasOne(Review,    { foreignKey: 'bookingId', as: 'review' });
Review.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

module.exports = { User, Category, Service, Booking, Payment, Review };
