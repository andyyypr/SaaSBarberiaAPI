const express = require("express");
const router = express.Router();
const loguinController = require("../controllers/loguinController.js");

router.post("/register", loguinController.registerUser);
router.post("/login", loguinController.loginUser);

module.exports = router;
