const db = require("../../config/db");

const getAllInventory = (callback) => {
  const query = `
    SELECT 
      p.id,
      p.name,
      p.type,
      i.low_stock_threshold,
      i.full_stock,
      i.empty_stock,
      i.quantity,

      CASE 
        WHEN p.type = 'gas' THEN i.full_stock
        ELSE i.quantity
      END as available

    FROM products p
    JOIN inventory i ON p.id = i.product_id
  `;

  db.all(query, [], (err, rows) => {
    if (err) return callback(err);
    callback(null, rows);
  });
};

const getStockAlerts = (callback) => {
  const query = `
    SELECT 
      p.id,
      p.name,
      p.type,
      i.low_stock_threshold,
      i.full_stock,
      i.empty_stock,
      i.quantity,

      CASE 
        WHEN p.type = 'gas' THEN i.full_stock
        ELSE i.quantity
      END as available

    FROM products p
    JOIN inventory i ON p.id = i.product_id
  `;

  db.all(query, [], (err, rows) => {
    if (err) return callback(err);

    const alerts = rows.filter(item => item.available <= item.low_stock_threshold);

    callback(null, alerts);
  });
};

module.exports = {
  getAllInventory,
  getStockAlerts
};
