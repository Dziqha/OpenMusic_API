const express = require("express");
const router = express.Router();
const PlaylistController = require("../controllers/playlist_controller");
const PlaylistActivityController = require("../controllers/playlistActivity_controller");

router.post("/", PlaylistController.createPlaylist);
router.get("/", PlaylistController.getAllPlaylist);
router.get("/user", PlaylistController.getPlaylistByUser);
router.post("/:id/songs", PlaylistController.addSongToPlaylist);
router.get("/:id/songs", PlaylistController.getPlaylistWithSongs);
router.delete("/:id/songs", PlaylistController.deleteSongFromPlaylist);
router.delete("/:id", PlaylistController.deletePlaylist);
router.get("/:id/activities", PlaylistActivityController.getPlaylistActivities);

module.exports = router;