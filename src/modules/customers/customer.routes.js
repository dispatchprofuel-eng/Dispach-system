const express = require("express");
const router = express.Router();
const controller = require("./customer.controller");

// Routes
router.post("/", controller.createCustomer);
router.get("/", controller.getAllCustomers);
router.get("/phone/:phone", controller.getCustomerByPhone);

module.exports = router;
