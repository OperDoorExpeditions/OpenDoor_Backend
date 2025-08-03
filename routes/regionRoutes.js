const express = require("express");
const regionController = require("../controllers/regionController");

const router = express.Router();

router.post("/", regionController.createRegion);
router.get("/", regionController.getRegions);

module.exports = router;
