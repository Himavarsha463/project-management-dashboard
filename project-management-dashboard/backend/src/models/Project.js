const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Project = sequelize.define('Project', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  status: { type: DataTypes.ENUM('active', 'completed', 'archived'), defaultValue: 'active' },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high'), defaultValue: 'medium' },
  color: { type: DataTypes.STRING, defaultValue: '#6366f1' },
  dueDate: { type: DataTypes.DATE },
  ownerId: { type: DataTypes.UUID, allowNull: false }
});

module.exports = Project;
