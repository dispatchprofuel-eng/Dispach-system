const db = require("./src/config/db");

const products = [
  // 🔥 GAS CYLINDERS (6KG)
  ["K-Gas 6kg", "gas", "k-gas", "6kg", "cylinder"],
  ["Total 6kg", "gas", "total", "6kg", "cylinder"],
  ["Ola Mpish 6kg", "gas", "ola-mpish", "6kg", "cylinder"],
  ["Afrigas 6kg", "gas", "afrigas", "6kg", "cylinder"],
  ["Hashi 6kg", "gas", "hashi", "6kg", "cylinder"],
  ["Sea Gas 6kg", "gas", "sea gas", "6kg", "cylinder"],
  ["Local 6kg", "gas", "local", "6kg", "cylinder"],

  // 🔥 GAS CYLINDERS (13KG)
  ["K-Gas 13kg", "gas", "k-gas", "13kg", "cylinder"],
  ["Total 13kg", "gas", "total", "13kg", "cylinder"],
  ["Ola Mpish 13kg", "gas", "ola-mpish", "13kg", "cylinder"],
  ["Afrigas 13kg", "gas", "afrigas", "13kg", "cylinder"],
  ["Hashi 13kg", "gas", "hashi", "13kg", "cylinder"],
  ["Sea Gas 13kg", "gas", "sea gas", "13kg", "cylinder"],
  ["Local 13kg", "gas", "local", "13kg", "cylinder"],

  // 🧰 ACCESSORIES
  ["Burner", "accessory", null, null, "burner"],
  ["Grill (6kg)", "accessory", null, "6kg", "grill"],
  ["Regulator", "accessory", null, null, "regulator"]
];

const insertProducts = () => {
  const stmt = db.prepare(`
    INSERT INTO products (name, type, brand, size, category)
    VALUES (?, ?, ?, ?, ?)
  `);

  products.forEach(p => stmt.run(p));

  stmt.finalize();
  console.log("✅ Products inserted");
};

insertProducts();
