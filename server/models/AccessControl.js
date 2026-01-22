const mongoose = require('mongoose');

const accessControlSchema = new mongoose.Schema({
  name: { type: String, required: true },
  path: { type: String, required: true },
  parent_path: { type: String, default: null },
  hierarchy_id: { type: String, required: true },
  type: { type: String, required: true }, // e.g., menu, API, UI
  method: { type: String, required: true }, // GET, POST, etc.
}, { timestamps: true });

module.exports = mongoose.model('AccessControl', accessControlSchema);