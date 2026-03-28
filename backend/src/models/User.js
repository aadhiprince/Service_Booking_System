const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type:         DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey:   true,
  },
  name: {
    type:      DataTypes.STRING(150),
    allowNull: false,
  },
  email: {
    type:      DataTypes.STRING(200),
    allowNull: false,
    unique:    true,
    validate:  { isEmail: true },
  },
  password: {
    type:      DataTypes.STRING(255),
    allowNull: false,
  },
  role: {
    type:         DataTypes.ENUM('CUSTOMER', 'VENDOR', 'ADMIN'),
    allowNull:    false,
    defaultValue: 'CUSTOMER',
  },
  status: {
    type:         DataTypes.ENUM('ACTIVE', 'SUSPENDED', 'PENDING'),
    allowNull:    false,
    defaultValue: 'ACTIVE',
  },
}, {
  tableName:  'users',
  timestamps: true,
});

module.exports = User;
