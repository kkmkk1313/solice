const express = require("express");
const router = express.Router();
const accessControlController = require("./accessController");

// Routes
router.get("", accessControlController.handleGetAllAccessControls);
router.post("", accessControlController.handleAddAccessControl);
router.put("/:id", accessControlController.handleUpdateAccessControl);
router.delete("/:id", accessControlController.handleDeleteAccessControl);
router.get("/me", accessControlController.handleGetMyAccessControl);

module.exports = router;