const Joi = require("joi");

const playlistActivitySchema = Joi.object({
    id: Joi.string().required(),
});

module.exports = { playlistActivitySchema };