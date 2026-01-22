const AccessControl = require('../../models/AccessControl');
const Permission = require('../../models/Permission'); // Assuming you have this model for permissions

// Add new access control
const addAccessControl = async (payload) => {
  const { name, path, hierarchy_id, type, method, parent_path } = payload;

  const newAccessControl = new AccessControl({
    name,
    path,
    hierarchy_id,
    parent_path,
    type,
    method,
  });

  await newAccessControl.save();
  return 1; // affected rows count
};

// Update existing access control
const updateAccessControl = async (payload) => {
  const { id, name, path, hierarchy_id, type, method } = payload;

  const result = await AccessControl.updateOne(
    { _id: id },
    {
      $set: {
        name,
        path,
        hierarchy_id,
        type,
        method,
      }
    }
  );

  return result.nModified; // number of documents modified
};

// Delete access control by ID
const deleteAccessControl = async (id) => {
  const result = await AccessControl.deleteOne({ _id: id });
  return result.deletedCount; // 1 if deleted, 0 if not found
};

// Get all access controls
const getAllAccessControls = async () => {
  const accessControls = await AccessControl.find({});
  return accessControls;
};

// Get permissions for a role
const getMyAccessControl = async (roleId) => {
  if (Number(roleId) === 1) {
    // Admin role: get all
    return await AccessControl.find({});
  } else {
    // Non-admin: get permissions based on role
    const permissions = await Permission.find({ role_id: roleId }).populate('access_control_id');
    return permissions.map(p => p.access_control_id);
  }
};

module.exports = {
  addAccessControl,
  updateAccessControl,
  deleteAccessControl,
  getAllAccessControls,
  getMyAccessControl,
};