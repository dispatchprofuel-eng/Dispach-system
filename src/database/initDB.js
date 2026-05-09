const db = require('../config/db');

const initDB = () => {
  db.serialize(() => {

    // USERS
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        role TEXT
      )
    `);

    // CUSTOMERS
    db.run(`
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        phone TEXT UNIQUE,
        location TEXT,
        place_name TEXT,
        google_map_link TEXT,
        latitude REAL,
        longitude REAL,
        debt_balance REAL DEFAULT 0,
        points INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // ORDERS
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER,
        rider_id INTEGER,

        cylinder_type TEXT,
        quantity INTEGER DEFAULT 1,
        total_amount REAL,
        payment_type TEXT,

        status TEXT DEFAULT 'pending',

        -- 📍 LOCATION SNAPSHOT
        place_name TEXT,
        location TEXT,
        google_map_link TEXT,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (customer_id) REFERENCES customers(id)
      )
    `);

    // PRODUCTS
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT,
        brand TEXT,
        size TEXT,
        category TEXT,
        min_stock INTEGER DEFAULT 5,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // INVENTORY
    db.run(`
      CREATE TABLE IF NOT EXISTS inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER,

        full_stock INTEGER DEFAULT 0,
        empty_stock INTEGER DEFAULT 0,

        quantity INTEGER DEFAULT 0,

        low_stock_threshold INTEGER DEFAULT 5,

        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

    // ORDER ITEMS
    db.run(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        type TEXT,

        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

    // CUSTOMER CYLINDERS
    db.run(`
      CREATE TABLE IF NOT EXISTS customer_cylinders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER,

        original_product_id INTEGER,
        current_product_id INTEGER,

        status TEXT DEFAULT 'active',

        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (customer_id) REFERENCES customers(id),
        FOREIGN KEY (original_product_id) REFERENCES products(id),
        FOREIGN KEY (current_product_id) REFERENCES products(id)
      )
    `);

    // REFILL BATCHES
    db.run(`
      CREATE TABLE IF NOT EXISTS refill_batches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date_sent DATETIME DEFAULT CURRENT_TIMESTAMP,
        date_returned DATETIME,

        status TEXT DEFAULT 'sent',
        -- sent | partially_received | received

        received_by TEXT,
        notes TEXT
      )
    `);

    // REFILL ITEMS
    db.run(`
      CREATE TABLE IF NOT EXISTS refill_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        batch_id INTEGER,
        product_id INTEGER,

        quantity_sent INTEGER DEFAULT 0,
        quantity_returned INTEGER DEFAULT 0,

        FOREIGN KEY (batch_id) REFERENCES refill_batches(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

  });

  console.log('✅ Tables ready');
};

module.exports = initDB;
