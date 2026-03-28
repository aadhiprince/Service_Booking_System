const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Booking = sequelize.define('Booking', {
  id: {
    type:         DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey:   true,
  },
  customerId: {
    type:      DataTypes.UUID,
    allowNull: false,
  },
  vendorId: {
    type:      DataTypes.UUID,
    allowNull: false,
  },
  serviceId: {
    type:      DataTypes.UUID,
    allowNull: false,
  },
  bookingDate: {
    type:      DataTypes.DATEONLY,
    allowNull: false,
  },
  timeSlot: {
    type:      DataTypes.STRING(20),
    allowNull: false,
  },
  status: {
    type:         DataTypes.ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED'),
    allowNull:    false,
    defaultValue: 'PENDING',
  },
  bookingAmount: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  commissionAmount: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  vendorEarning: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
}, {
  tableName:  'bookings',
  timestamps: true,
});

module.exports = Booking;
