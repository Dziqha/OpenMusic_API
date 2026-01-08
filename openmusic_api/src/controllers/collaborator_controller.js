const validateCollaborator = require("../models/collaborator_model");
const collaboratorService = require("../services/api/collaborator_api_service");

async function createCollaborator(req, res) {
  try {
    const { userId, playlistId } = req.body;
    const ownerId = req.auth.userId;

    const validationResult = validateCollaborator.collaboratorSchema.validate({
      playlistId,
      userId,
    });

    if (validationResult.error) {
      return res.status(400).json({
        status: "fail",
        message: validationResult.error.details[0].message,
      });
    }

    const result = await collaboratorService.createCollaborator(
      { playlistId, userId },
      ownerId
    );

    const { statusCode, ...body } = result;
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
}

async function deleteCollaborator(req, res) {
  try {
    const { userId, playlistId } = req.body;
    const ownerId = req.auth.userId; 

    const validationResult = validateCollaborator.collaboratorSchema.validate({
      playlistId,
      userId,
    });

    if (validationResult.error) {
      return res.status(400).json({
        status: "fail",
        message: validationResult.error.details[0].message,
      });
    }

    const result = await collaboratorService.deleteCollaborator(
      playlistId,
      userId,
      ownerId
    );

    const { statusCode, ...body } = result;
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
}

module.exports = { createCollaborator, deleteCollaborator };
