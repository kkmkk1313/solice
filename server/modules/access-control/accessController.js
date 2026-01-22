const { processAddAccessControl, processUpdateAccessContorl, processDeleteAccessControl, processGetAllAccessControls, processGetMyAccessControl } = require("./accessService");

const handleAddAccessControl = async (req, res) => {
    const payload = req.body;
    const message = await processAddAccessControl(payload);
    res.json(message);
};

const handleUpdateAccessControl = async (req, res) => {
    const { id } = req.params;
    const payload = req.body;
    const message = await processUpdateAccessContorl({ ...payload, id });
    res.json(message);
};

const handleDeleteAccessControl = async (req, res) => {
    const { id } = req.params;
    const message = await processDeleteAccessControl(id);
    res.json(message);
};

const handleGetAllAccessControls = async (req, res) => {
    const permissions = await processGetAllAccessControls();
    res.json({ permissions });
};

const handleGetMyAccessControl = async (req, res) => {
    const { roleId } = req.user;
    const permissions = await processGetMyAccessControl(roleId);
    res.json({ permissions });
};

module.exports = {
    handleAddAccessControl,
    handleUpdateAccessControl,
    handleDeleteAccessControl,
    handleGetAllAccessControls,
    handleGetMyAccessControl
};