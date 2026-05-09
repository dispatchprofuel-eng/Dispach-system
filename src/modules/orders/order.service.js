const db = require("../../config/db");
const { normalizePhone } = require("../../utils/phone");

const createOrder = (data, callback) => {
  let { phone, name, location, place_name, items, payment_type } = data;

  // HANDLE WALK-IN
  if (!phone) {
    phone = "WALKIN-" + Date.now();
    name = name || "Walk-in Customer";
  } else {
    phone = normalizePhone(phone);
    if (!phone) return callback(new Error("Invalid phone"));
  }

  // FIND OR CREATE CUSTOMER
  db.get("SELECT * FROM customers WHERE phone = ?", [phone], (err, customer) => {
    if (err) {
      console.error("❌ SQLITE ERROR:", err.message);
      console.error("❌ FULL ERROR:", err);
      return callback(err);
    }

    if (!customer) {
      db.run(
        `INSERT INTO customers (name, phone, location, place_name)
         VALUES (?, ?, ?, ?)`,
        [name, phone, location, place_name],
        function (err) {
          if (err) {
            console.error("❌ SQLITE ERROR:", err.message);
            console.error("❌ FULL ERROR:", err);
            return callback(err);
          }
          createOrderWithCustomer(this.lastID);
        }
      );
    } else {
      createOrderWithCustomer(customer.id);
    }
  });

  // MAIN ORDER LOGIC
  function createOrderWithCustomer(customerId) {
    db.run(
      `INSERT INTO orders (customer_id, payment_type)
       VALUES (?, ?)`,
      [customerId, payment_type],
      function (err) {
        if (err) {
          console.error("❌ SQLITE ERROR:", err.message);
          console.error("❌ FULL ERROR:", err);
          return callback(err);
        }

        const orderId = this.lastID;

        processItems(orderId, customerId, items, callback);
      }
    );
  }
};

// 🔥 PROCESS ITEMS + UPDATE INVENTORY
function processItems(orderId, customerId, items, callback) {
  const stmt = db.prepare(`
    INSERT INTO order_items (order_id, product_id, quantity, type)
    VALUES (?, ?, ?, ?)
  `);

  items.forEach(item => {
    stmt.run(orderId, item.product_id, item.quantity, item.type);

    updateInventory(item);
    handleCylinderOwnership(customerId, item);
  });

  stmt.finalize();
  callback(null, { message: "Order created with items" });
}

// 🔥 INVENTORY LOGIC
function updateInventory(item) {
  const { product_id, quantity, type } = item;

  db.get(
    "SELECT type FROM products WHERE id = ?",
    [product_id],
    (err, product) => {
      if (err || !product) return;

      if (product.type === "gas") {
        if (type === "exchange") {
          db.run(
            `UPDATE inventory
             SET full_stock = full_stock - ?,
                 empty_stock = empty_stock + ?
             WHERE product_id = ?`,
            [quantity, quantity, product_id]
          );
        } else {
          // full sale
          db.run(
            `UPDATE inventory
             SET full_stock = full_stock - ?
             WHERE product_id = ?`,
            [quantity, product_id]
          );
        }
      } else {
        // accessory
        db.run(
          `UPDATE inventory
           SET quantity = quantity - ?
           WHERE product_id = ?`,
          [quantity, product_id]
        );
      }
    }
  );
}

function handleCylinderOwnership(customerId, item) {
  const { product_id, returned_product_id, quantity } = item;

  if (!returned_product_id) return;

  db.get(
    `SELECT * FROM customer_cylinders 
     WHERE customer_id = ? 
     AND original_product_id = ?`,
    [customerId, returned_product_id],
    (err, record) => {
      if (err) return;

      // IF NO RECORD → CREATE
      if (!record) {
        db.run(
          `INSERT INTO customer_cylinders 
          (customer_id, original_product_id, current_product_id, status)
          VALUES (?, ?, ?, ?)`,
          [
            customerId,
            returned_product_id,
            product_id,
            product_id === returned_product_id ? "active" : "temporary_swap"
          ]
        );
      } else {
        // UPDATE EXISTING
        db.run(
          `UPDATE customer_cylinders
           SET current_product_id = ?,
               status = ?,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [
            product_id,
            product_id === record.original_product_id ? "active" : "temporary_swap",
            record.id
          ]
        );
      }
    }
  );
}

const getAllOrders = (callback) => {
  const query = `
    SELECT 
      o.id,
      c.name as customer_name,
      c.phone,
      o.payment_type,
      o.created_at
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    ORDER BY o.created_at DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error("❌ SQLITE ERROR:", err.message);
      console.error("❌ FULL ERROR:", err);
      return callback(err);
    }
    callback(null, rows);
  });
};

module.exports = {
  createOrder,
  getAllOrders
};

