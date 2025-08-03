const express = require("express");
const destinationController = require("../controllers/destinationController");

const router = express.Router();

router.post("/", destinationController.createDestination);
router.get("/", destinationController.getDestinations);

module.exports = router;
