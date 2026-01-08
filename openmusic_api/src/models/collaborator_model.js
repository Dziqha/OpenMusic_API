const Joi = require("joi");

const collaboratorSchema = Joi.object({
    playlistId: Joi.string().required(),
    userId: Joi.string().required(),
});

module.exports = { collaboratorSchema };