const validateSong = require("../models/song_model");
const songService = require("../services/api/song_api_service");


async function createSong(req, res) {
    try {
        const song = req.body;
        const validationResult = validateSong.songSchema.validate(song);
        if (validationResult.error) {
            return res.status(400).json({ status: "fail", message: validationResult.error.details[0].message});
        }
        const newSong = await songService.createSong(song);
        const { statusCode, ...body } = newSong;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

async function getAllSong(req, res) {
    try {
        const { title, performer } = req.query;
        const songs = await songService.getAllSong(title, performer);
        const { statusCode, ...body } = songs;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}


async function getSongById(req, res) {
    try {
        const { id } = req.params;
        const song = await songService.getSongById(id);
        const { statusCode, ...body } = song;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

async function updateSong(req, res) {
    try {
        const { id } = req.params;
        const song = req.body;
        const validationResult = validateSong.songSchema.validate(song);
        if (validationResult.error) {
            return res.status(400).json({ status: "fail", message: validationResult.error.details[0].message});
        }
        const updatedSong = await songService.updateSong(id, song);
        const { statusCode, ...body } = updatedSong;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

async function deleteSong(req, res) {
    try {
        const { id } = req.params;
        const deletedSong = await songService.deleteSong(id);
        const { statusCode, ...body } = deletedSong;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

module.exports = {
    createSong,
    getAllSong,
    getSongById,
    updateSong,
    deleteSong
}