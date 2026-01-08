const express = require("express");
const router = express.Router();
const ExportController = require("../controllers/playlist_controller");
router.post("/playlists/:id", ExportController.exportPlaylist);
module.exports = router;