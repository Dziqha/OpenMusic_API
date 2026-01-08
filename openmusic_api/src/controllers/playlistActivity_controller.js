const validatePlaylistActivity = require("../models/playlistActivity_model");
const playlistActivityService = require("../services/api/playlistActivity_api_service");


async function getPlaylistActivities(req, res) {
    try {
        const { id } = req.params;
        const { userId } = req.auth;
        const validationResult = validatePlaylistActivity.playlistActivitySchema.validate({ id });
        if (validationResult.error) {
            return res.status(400).json({ status: "fail", message: validationResult.error.details[0].message });
        }
        const playlistActivities = await playlistActivityService.getPlaylistActivities(id, userId);
        const { statusCode, ...body } = playlistActivities;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

module.exports = { getPlaylistActivities };