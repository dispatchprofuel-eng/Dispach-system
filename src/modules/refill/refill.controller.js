const refillService = require("./refill.service");

const send = (req, res) => {
  refillService.sendToRefill(req.body.items, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

const receive = (req, res) => {
  const { batchId, items } = req.body;

  refillService.receiveFromRefill(batchId, items, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

const markReceived = (req, res) => {
  const { batchId, notes } = req.body;

  refillService.markBatchReceived(batchId, notes, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

const getBatches = (req, res) => {
  refillService.getAllBatches((err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

module.exports = {
  send,
  receive,
  markReceived,
  getBatches
};
