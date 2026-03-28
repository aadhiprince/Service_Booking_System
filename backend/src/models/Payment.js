const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
  id: {
    type:         DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey:   true,
  },
  bookingId: {
    type:      DataTypes.UUID,
    allowNull: false,
  },
  amount: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  paymentStatus: {
    type:         DataTypes.ENUM('INITIATED', 'SUCCESS', 'FAILED'),
    allowNull:    false,
    defaultValue: 'INITIATED',
  },
  paymentMethod: {
    type:         DataTypes.STRING(50),
    allowNull:    false,
    defaultValue: 'ONLINE',
  },
}, {
  tableName:  'payments',
  timestamps: true,
});

module.exports = Payment;
