const express = require("express");
const router = express.Router();
const inventoryController = require("./inventory.controller");

router.get("/", inventoryController.getInventory);
router.get("/alerts", inventoryController.getAlerts);

module.exports = router;
