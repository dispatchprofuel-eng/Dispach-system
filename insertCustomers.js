const db = require("./src/config/db");

const insertCustomers = () => {
  const customers = [
    ["John Mwangi", "0710000001", "Ruiru"],
    ["Jane Wanjiku", "0710000002", "Kahawa West"],
    ["Peter Kamau", "0710000003", "Githurai 44"],
    ["Mary Njeri", "0710000004", "Kasarani"],
    ["David Otieno", "0710000005", "Thika Road"],
    ["Grace Akinyi", "0710000006", "Roysambu"],
    ["Samuel Kiptoo", "0710000007", "Zimmerman"],
    ["Faith Wambui", "0710000008", "Kahawa Sukari"],
    ["Brian Mutiso", "0710000009", "Membley"],
    ["Esther Nyambura", "0710000010", "Githurai 45"]
  ];

  const stmt = db.prepare(
    "INSERT INTO customers (name, phone, location) VALUES (?, ?, ?)"
  );

  customers.forEach((c) => {
    stmt.run(c, (err) => {
      if (err) {
        console.log("❌ Error inserting:", err.message);
      }
    });
  });

  stmt.finalize(() => {
    console.log("✅ 10 customers inserted successfully");
  });
};

insertCustomers();