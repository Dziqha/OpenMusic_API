const express = require("express");
const router = express.Router();
const CollaboratorController = require("../controllers/collaborator_controller");

router.post("/", CollaboratorController.createCollaborator);
router.delete("/", CollaboratorController.deleteCollaborator);

module.exports = router;