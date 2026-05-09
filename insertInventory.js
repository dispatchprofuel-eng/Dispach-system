const db = require("./src/config/db");

const setupInventory = () => {
  db.all("SELECT id, type FROM products", [], (err, products) => {
    if (err) throw err;

    const stmt = db.prepare(`
      INSERT INTO inventory (product_id, full_stock, empty_stock, quantity)
      VALUES (?, ?, ?, ?)
    `);

    products.forEach(p => {
      if (p.type === "gas") {
        // Example starting stock
        stmt.run(p.id, 10, 2, 0);
      } else {
        // Accessories
        stmt.run(p.id, 0, 0, 20);
      }
    });

    stmt.finalize();
    console.log("✅ Inventory initialized");
  });
};

setupInventory();
