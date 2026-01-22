const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
  role_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
  access_control_id: { type: mongoose.Schema.Types.ObjectId, ref: 'AccessControl', required: true },
  // other fields if needed
});

module.exports = mongoose.model('Permission', permissionSchema);