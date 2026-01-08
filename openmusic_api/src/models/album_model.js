const Joi = require("joi");

const albumSchema = Joi.object({
    name: Joi.string().required(),
    year: Joi.number().required()
});

const coverSchema = Joi.object({
    id: Joi.string().required(),
});


module.exports = { albumSchema , coverSchema };