const orderService = require("./order.service");

// Create order
const createOrder = (req, res) => {
  orderService.createOrder(req.body, (err, result) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    res.json({
      message: "Order created",
      data: result,
    });
  });
};

// Get all orders
const getAllOrders = (req, res) => {
  orderService.getAllOrders((err, orders) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(orders);
  });
};

module.exports = {
  createOrder,
  getAllOrders,
};
