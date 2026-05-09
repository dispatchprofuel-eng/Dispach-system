const db = require("../../config/db");

// 🔥 SEND TO REFILL
const sendToRefill = (items, callback) => {
  db.run(`INSERT INTO refill_batches DEFAULT VALUES`, function (err) {
    if (err) {
      console.error("❌ SQLITE ERROR:", err.message);
      console.error("❌ FULL ERROR:", err);
      return callback(err);
    }

    const batchId = this.lastID;

    const stmt = db.prepare(`
      INSERT INTO refill_items (batch_id, product_id, quantity_sent)
      VALUES (?, ?, ?)
    `);

    items.forEach(item => {
      stmt.run(batchId, item.product_id, item.quantity);

      // 🔥 REMOVE FROM EMPTY STOCK
      db.run(`
        UPDATE inventory
        SET empty_stock = empty_stock - ?
        WHERE product_id = ?
      `, [item.quantity, item.product_id]);
    });

    stmt.finalize();

    callback(null, { message: "Sent to refill", batchId });
  });
};

// 🔥 RECEIVE FROM REFILL
const receiveFromRefill = (batchId, items, callback) => {
  items.forEach(item => {
    const { product_id, quantity_returned } = item;

    // 1. Get original sent quantity
    db.get(
      `SELECT quantity_sent FROM refill_items 
       WHERE batch_id = ? AND product_id = ?`,
      [batchId, product_id],
      (err, row) => {
        if (err || !row) return;

        const expected = row.quantity_sent;
        const returned = quantity_returned;
        const pending = expected - returned;

        // 2. Update refill item
        db.run(
          `UPDATE refill_items
           SET quantity_returned = ?
           WHERE batch_id = ? AND product_id = ?`,
          [returned, batchId, product_id]
        );

        // 3. Update inventory (FULL stock increases)
        db.run(
          `UPDATE inventory
           SET full_stock = full_stock + ?
           WHERE product_id = ?`,
          [returned, product_id]
        );

        // 4. If pending → log alert
        if (pending > 0) {
          console.log(
            `🔁 Pending return: ${pending} cylinders for product ${product_id}`
          );
        }
      }
    );
  });

  // UPDATE BATCH STATUS
  db.run(`
    UPDATE refill_batches
    SET status = 'returned',
        date_returned = CURRENT_TIMESTAMP
    WHERE id = ?
  `, [batchId], (err) => {
    if (err) {
      console.error("❌ SQLITE ERROR:", err.message);
      console.error("❌ FULL ERROR:", err);
      return callback(err);
    }

    callback(null, { message: "Refill received" });
  });
};

// 🔥 MARK BATCH AS RECEIVED
const markBatchReceived = (batchId, notes, callback) => {
  db.run(
    `UPDATE refill_batches
     SET status = 'received',
         date_returned = CURRENT_TIMESTAMP,
         notes = ?
     WHERE id = ?`,
    [notes || null, batchId],
    function (err) {
      if (err) {
        console.error("❌ SQLITE ERROR:", err.message);
        console.error("❌ FULL ERROR:", err);
        return callback(err);
      }
      callback(null, { message: "Batch marked as received" });
    }
  );
};

const getAllBatches = (callback) => {
  db.all(
    `SELECT * FROM refill_batches ORDER BY date_sent DESC`,
    [],
    (err, rows) => {
      if (err) return callback(err);
      callback(null, rows);
    }
  );
};

const getBatchDetails = (batchId, callback) => {
  const query = `
    SELECT 
      p.name,
      ri.quantity_sent,
      ri.quantity_returned,
      (ri.quantity_sent - ri.quantity_returned) AS pending
    FROM refill_items ri
    JOIN products p ON ri.product_id = p.id
    WHERE ri.batch_id = ?
  `;

  db.all(query, [batchId], (err, rows) => {
    if (err) return callback(err);
    callback(null, rows);
  });
};

module.exports = {
  sendToRefill,
  receiveFromRefill,
  markBatchReceived,
  getAllBatches,
  getBatchDetails
};
