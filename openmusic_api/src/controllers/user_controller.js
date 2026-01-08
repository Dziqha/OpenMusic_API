const validateUser = require("../models/user_model");
const userService = require("../services/api/user_api_service");



async function registerUser(req, res) {
    try {
        const user = req.body;
        const validationResult = validateUser.userRegisterSchema.validate(user);
        if (validationResult.error) {
            return res.status(400).json({ status: "fail", message: validationResult.error.details[0].message});
        }
        const registeredUser = await userService.registerUser(user);
        const { statusCode, ...body } = registeredUser;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

async function loginUser(req, res) {
    try {
        const user = req.body;
        const validationResult = validateUser.userLoginSchema.validate(user);
        if (validationResult.error) {
            return res.status(400).json({ status: "fail", message: validationResult.error.details[0].message});
        }
        const loginUser = await userService.loginUser(user);
        const { statusCode, ...body } = loginUser;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

async function updateAccessToken(req, res) {
    try {
        const { refreshToken } = req.body;
        const updatedRefreshToken = await userService.UpdateAccessToken(refreshToken);
        const { statusCode, ...body } = updatedRefreshToken;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}


async function deleteAccessToken(req, res) {
    try {
        const { refreshToken } = req.body;
        const deletedRefreshToken = await userService.DeleteAccessToken(refreshToken);
        const { statusCode, ...body } = deletedRefreshToken;
        return res.status(statusCode).json(body);
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

module.exports = { registerUser, loginUser, updateAccessToken, deleteAccessToken };