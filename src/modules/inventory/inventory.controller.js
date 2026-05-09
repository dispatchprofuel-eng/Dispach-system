const inventoryService = require("./inventory.service");

const getInventory = (req, res) => {
  inventoryService.getAllInventory((err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

const getAlerts = (req, res) => {
  inventoryService.getStockAlerts((err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

module.exports = {
  getInventory,
  getAlerts
};

