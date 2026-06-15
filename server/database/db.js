const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'indespice.db');
const db = new Database(dbPath);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK(category IN ('spice', 'dry_fruit', 'seed')),
    price REAL NOT NULL,
    unit TEXT NOT NULL,
    stock INTEGER DEFAULT 100,
    image TEXT,
    featured INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    email TEXT,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    items TEXT NOT NULL,
    total_amount REAL NOT NULL,
    payment_status TEXT DEFAULT 'pending',
    payment_method TEXT DEFAULT 'razorpay',
    order_status TEXT DEFAULT 'placed' CHECK(order_status IN ('placed', 'confirmed', 'processing', 'shipped', 'delivered')),
    estimated_delivery TEXT,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS shop_info (
    id INTEGER PRIMARY KEY CHECK(id = 1),
    shop_name TEXT DEFAULT 'IndeSpice',
    address TEXT,
    phone TEXT,
    email TEXT,
    map_embed TEXT,
    latitude REAL,
    longitude REAL,
    opening_hours TEXT,
    social_links TEXT
  );
`);

// Migration: Add payment_method column if it doesn't exist (for existing databases)
try {
  const cols = db.prepare("PRAGMA table_info(orders)").all();
  const hasPaymentMethod = cols.some(c => c.name === 'payment_method');
  if (!hasPaymentMethod) {
    db.exec("ALTER TABLE orders ADD COLUMN payment_method TEXT DEFAULT 'razorpay'");
  }
} catch (e) {
  // ignore
}

module.exports = db;
