const express = require("express");
const router = express.Router();
const AlbumController = require("../controllers/album_controller");
const authenticateToken = require("../middlewares/auth_middleware");

router.post("/", AlbumController.createAlbum);
router.get("/", AlbumController.getAllAlbum);
router.get("/:id", AlbumController.getAlbumById);
router.put("/:id", AlbumController.updateAlbum);
router.delete("/:id", AlbumController.deleteAlbum);
router.post("/:id/covers", AlbumController.uploadCoverAlbum);
router.post("/:id/likes", authenticateToken, AlbumController.likeAlbum);
router.delete("/:id/likes", authenticateToken, AlbumController.unlikeAlbum);
router.get("/:id/likes", AlbumController.getAlbumLikes);


module.exports = router;                                                                                                                                                                                                                                                                                                                                   