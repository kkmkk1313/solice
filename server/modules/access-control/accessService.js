const {
  addAccessControl,
  updateAccessControl,
  deleteAccessControl,
  getAllAccessControls,
  getMyAccessControl
} = require("./accessRepository");

const { accessModuleHandler } = require("./accessModule");


const processAddAccessControl = async (payload) => {
    const affectedRow = await addAccessControl(payload);
    if (affectedRow <= 0) {
        throw new Error("Unable to add access control");
    }
    return { message: "New access control added successfully" };
};

const processUpdateAccessContorl = async (payload) => {
    const affectedRow = await updateAccessControl(payload);
    if (affectedRow <= 0) {
        throw new Error("Unable to update access control");
    }
    return { message: "Access control updated successfully" };
};

const processDeleteAccessControl = async (id) => {
    const affectedRow = await deleteAccessControl(id);
    if (affectedRow <= 0) {
        throw new Error("Unable to delete access control");
    }
    return { message: "Access control deleted successfully" };
};

const processGetAllAccessControls = async () => {
    const accessControls = await getAllAccessControls();
    if (accessControls.length === 0) {
        throw new Error("Access controls not found");
    }
    // Assuming you have a function to build hierarchy if needed
    // const hierarchialAccessControls = getAccessItemHierarchy(accessControls);
    // For simplicity, returning flat list
    return accessControls;
};

const processGetMyAccessControl = async (roleId) => {
    const permissions = await getMyAccessControl(roleId);
    if (permissions.length === 0) {
        throw new Error("You do not have permission to the system.");
    }
    // Placeholder for formatting permissions if needed
    // const { hierarchialMenus, apis, uis } = formatMyPermission(permissions);
    // For simplicity, returning raw permissions
    return {
        menus: permissions,
        apis: [], // fill as needed
        uis: []   // fill as needed
    };
};

module.exports = accessModuleHandler(async () => {
  return {
    processAddAccessControl,
    processUpdateAccessContorl,
    processDeleteAccessControl,
    processGetAllAccessControls,
    processGetMyAccessControl
  };
});