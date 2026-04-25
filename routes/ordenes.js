const express = require("express");
const router = express.Router();
const controller = require("../controllers/ordenController");

router.post("/orden", controller.crearOrden);

module.exports = router;