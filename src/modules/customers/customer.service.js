const db = require("../../config/db");
const { normalizePhone } = require("../../utils/phone");

// Create customer
const createCustomer = (data, callback) => {
  let { name, phone, location } = data;

  phone = normalizePhone(phone);

  if (!phone || phone.length !== 12) {
    return callback(new Error("Invalid Kenyan phone number"));
  }

  // Check if customer exists
  db.get(
    "SELECT * FROM customers WHERE phone = ?",
    [phone],
    (err, existing) => {
      if (err) return callback(err);

      if (existing) {
        return callback(new Error("Customer already exists"));
      }

      const query = `
        INSERT INTO customers (name, phone, location)
        VALUES (?, ?, ?)
      `;

      db.run(query, [name, phone, location], function (err) {
        if (err) return callback(err);

        callback(null, { id: this.lastID });
      });
    }
  );
};

// Get all customers
const getAllCustomers = (callback) => {
  db.all("SELECT * FROM customers", [], (err, rows) => {
    if (err) return callback(err);

    callback(null, rows);
  });
};

// Find customer by phone
const getCustomerByPhone = (phone, callback) => {
  phone = normalizePhone(phone);

  db.get(
    "SELECT * FROM customers WHERE phone = ?",
    [phone],
    (err, row) => {
      if (err) return callback(err);

      callback(null, row);
    }
  );
};

module.exports = {
  createCustomer,
  getAllCustomers,
  getCustomerByPhone,
};
