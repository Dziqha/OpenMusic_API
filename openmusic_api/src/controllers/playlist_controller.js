const validatePlaylist = require("../models/playlist_model");
const playlistService = require("../services/api/playlist_api_service");
const validatePlaylistSong = require("../models/playlist_model");
const validateExportPlaylist = require("../models/playlist_model");


async function createPlaylist(req, res) {
    try {
        const playlist = req.body;
        const validationResult = validatePlaylist.playlistSchema.validate(playlist);
        if (validationResult.error) {
            return res.status(400).json({ status: "fail", message: validationResult.error.details[0].message });
        }
        const { userId } = req.auth;
        const createdPlaylist = await playlistService.createPlaylist(playlist, userId);
        const { statusCode, ...body } = createdPlaylist;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}


async function getAllPlaylist(req, res) {
    try {
        const { userId } = req.auth;
        const allPlaylist = await playlistService.getAllPlaylist(userId);
        const { statusCode, ...body } = allPlaylist;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

async function getPlaylistByUser(req, res) {
    try {
        const { userId } = req.auth;
        const playlist = await playlistService.getPlaylistByUser(userId);
        const { statusCode, ...body } = playlist;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}


async function addSongToPlaylist(req, res) {
    try {
        const { id } = req.params;
        const { songId } = req.body;
        const { userId } = req.auth;
        const validationResult = validatePlaylistSong.playlistSongSchema.validate({ id, songId });
        if (validationResult.error) {
            return res.status(400).json({ status: "fail", message: validationResult.error.details[0].message });
        }
        const addedSong = await playlistService.addSongToPlaylist(id, songId, userId);
        const { statusCode, ...body } = addedSong;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}


async function getPlaylistWithSongs(req, res) {
    try {
        const { id } = req.params;
        const { userId } = req.auth;
        const playlist = await playlistService.getPlaylistWithSongs(id, userId);
        const { statusCode, ...body } = playlist;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
    
}

async function deleteSongFromPlaylist(req, res) {
    try {
        const { id } = req.params;
        const { songId } = req.body;
        const { userId } = req.auth;
        const validationResult = validatePlaylistSong.playlistSongSchema.validate({ id, songId });
        if (validationResult.error) {
            return res.status(400).json({ status: "fail", message: validationResult.error.details[0].message });
        }
        const deletedSong = await playlistService.deleteSongFromPlaylist(id, songId, userId);
        const { statusCode, ...body } = deletedSong;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}


async function deletePlaylist(req, res) {
    try {
        const { id } = req.params;
        const { userId } = req.auth;
        const deletedPlaylist = await playlistService.deletePlaylist(id, userId);
        const { statusCode, ...body } = deletedPlaylist;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
    
}


async function exportPlaylist(req, res) {
    try {
        const { id } = req.params;
        const { userId } = req.auth;
        const { targetEmail } = req.body;
        const validateExport = validateExportPlaylist.exportPlaylistSchema.validate({ id, userId, targetEmail });
        if (validateExport.error) {
            return res.status(400).json({ status: "fail", message: validateExport.error.details[0].message });
        }
        const playlist = await playlistService.exportPlaylist(id, userId, targetEmail);
        const { statusCode, ...body } = playlist;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

module.exports = { createPlaylist, getAllPlaylist, getPlaylistByUser, addSongToPlaylist, getPlaylistWithSongs, deleteSongFromPlaylist, deletePlaylist, exportPlaylist };