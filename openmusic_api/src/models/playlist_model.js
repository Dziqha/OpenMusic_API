const Joi = require("joi");

const playlistSchema = Joi.object({
    name: Joi.string().required(),
});

const playlistSongSchema = Joi.object({
    songId: Joi.string().required(),
    id: Joi.string().required(),
});

const exportPlaylistSchema = Joi.object({
    id: Joi.string().required(),
    userId: Joi.string().required(),
    targetEmail: Joi.string().required(),
});

module.exports = { playlistSchema, playlistSongSchema, exportPlaylistSchema };