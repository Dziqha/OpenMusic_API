const validateAlbum = require("../models/album_model");
const AlbumService = require("../services/api/album_api_service");
const validateCover = require("../models/album_model");
const { uploadCover } = require("../utils/storage-cover_util");
const multer = require("multer");

async function createAlbum(req, res) {
  try {
    const album = req.body;
    const validationResult = validateAlbum.albumSchema.validate(album);
    if (validationResult.error) {
      return res.status(400).json({
        status: "fail",
        message: validationResult.error.details[0].message,
      });
    }
    const newAlbum = await AlbumService.createAlbum(album);
    const { statusCode, ...body } = newAlbum;
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
}

async function getAllAlbum(req, res) {
  try {
    const albums = await AlbumService.getAllAlbum();
    const { statusCode, ...body } = albums;
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
}

async function getAlbumById(req, res) {
  try {
    const { id } = req.params;
    const album = await AlbumService.getAlbumById(id);
    const { statusCode, ...body } = album;
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
}

async function updateAlbum(req, res) {
  try {
    const { id } = req.params;
    const album = req.body;
    const validationResult = validateAlbum.albumSchema.validate(album);
    if (validationResult.error) {
      return res.status(400).json({
        status: "fail",
        message: validationResult.error.details[0].message,
      });
    }
    const updatedAlbum = await AlbumService.updateAlbum(id, album);
    const { statusCode, ...body } = updatedAlbum;
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
}

async function deleteAlbum(req, res) {
  try {
    const { id } = req.params;
    const deletedAlbum = await AlbumService.deleteAlbum(id);
    const { statusCode, ...body } = deletedAlbum;
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
}

async function uploadCoverAlbum(req, res) {
  uploadCover(req, res, async (err) => {    
    if (err) {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return res
          .status(413)
          .json({ status: "fail", message: "File terlalu besar" });
      }
      return res.status(400).json({ status: "fail", message: err.message });
    }

    try {
      const { id } = req.params;
      const cover = req.file;
      if (!cover) {
        return res
          .status(400)
          .json({ status: "fail", message: "Cover belum diupload" });
      }

      const validationResult = validateCover.coverSchema.validate({ id });
      if (validationResult.error) {
        return res.status(400).json({
          status: "fail",
          message: validationResult.error.details[0].message,
        });
      }

      const updatedAlbum = await AlbumService.saveAlbumCover(id, cover);
      const { statusCode, ...body } = updatedAlbum;
      return res.status(statusCode).json(body);
    } catch (error) {
      return res.status(500).json({ status: "error", message: error.message });
    }
  });
}

async function likeAlbum(req, res) {
  try {
    const { id } = req.params;
    const { userId } = req.auth;
    const album = await AlbumService.likeAlbum(id, userId);
    const { statusCode, ...body } = album;
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
}

async function unlikeAlbum(req, res) {
  try {
    const { id } = req.params;
    const { userId } = req.auth;
    const album = await AlbumService.unlikeAlbum(id, userId);
    const { statusCode, ...body } = album;
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
}

async function getAlbumLikes(req, res) {
  try {
    const { id } = req.params;
    const album = await AlbumService.getAlbumLikes(id);
    const { statusCode, headers, ...body } = album;
    if(headers) {
      return res.set(headers).status(statusCode).json(body);
    }
    return res.status(statusCode).json(body);
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
  
}

module.exports = {
  createAlbum,
  getAllAlbum,
  getAlbumById,
  updateAlbum,
  deleteAlbum,
  uploadCoverAlbum,
  likeAlbum,
  unlikeAlbum,
  getAlbumLikes
};
