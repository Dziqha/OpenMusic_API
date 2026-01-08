const express = require("express");
const router = express.Router();
const UserController = require("../controllers/user_controller");

router.post("/users", UserController.registerUser);
router.post("/authentications", UserController.loginUser);
router.put("/authentications", UserController.updateAccessToken);
router.delete("/authentications", UserController.deleteAccessToken);


module.exports = router;