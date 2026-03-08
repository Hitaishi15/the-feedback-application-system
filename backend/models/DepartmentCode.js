const mongoose = require('mongoose');

const departmentCodeSchema = new mongoose.Schema({
  department: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DepartmentCode', departmentCodeSchema);
