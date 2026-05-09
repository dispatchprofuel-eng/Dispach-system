const customerService = require("./customer.service");

// Create customer
const createCustomer = (req, res) => {
  customerService.createCustomer(req.body, (err, result) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    res.json({
      message: "Customer created",
      data: result,
    });
  });
};

// Get all customers
const getAllCustomers = (req, res) => {
  customerService.getAllCustomers((err, customers) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(customers);
  });
};

// Get by phone
const getCustomerByPhone = (req, res) => {
  const { phone } = req.params;

  customerService.getCustomerByPhone(phone, (err, customer) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json(customer);
  });
};

module.exports = {
  createCustomer,
  getAllCustomers,
  getCustomerByPhone,
};
