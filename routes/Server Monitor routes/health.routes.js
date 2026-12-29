const express = require("express");
const router = express.Router();

const { healthCheck } = require("../../controllers/Server Monitor/health.controller.js");

router.get("/health", healthCheck);

module.exports = router;