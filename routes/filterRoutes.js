const express = require("express");
const filterController = require("../controllers/filterController");

const router = express.Router();

router.post("/", filterController.createFilter);
router.get("/:destinationId", filterController.getFiltersByDestination);

module.exports = router;
