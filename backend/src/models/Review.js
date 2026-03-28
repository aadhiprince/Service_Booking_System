const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Review = sequelize.define('Review', {
  id: {
    type:         DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey:   true,
  },
  bookingId: {
    type:      DataTypes.UUID,
    allowNull: false,
    unique:    true, // one review per booking
  },
  rating: {
    type:      DataTypes.INTEGER,
    allowNull: false,
    validate:  { min: 1, max: 5 },
  },
  comment: {
    type: DataTypes.TEXT,
  },
}, {
  tableName:  'reviews',
  timestamps: true,
});

module.exports = Review;
