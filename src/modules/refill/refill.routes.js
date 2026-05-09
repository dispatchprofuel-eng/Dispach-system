const express = require("express");
const router = express.Router();

const refillController = require("./refill.controller");
const refillService = require("./refill.service");

router.post("/send", refillController.send);
router.post("/receive", refillController.receive);
router.post("/mark-received", refillController.markReceived);
router.get("/batches", refillController.getBatches);
router.get("/batches/:id", (req, res) => {
  refillService.getBatchDetails(req.params.id, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
});

module.exports = router;
