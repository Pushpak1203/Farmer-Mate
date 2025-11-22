import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

sqlite3.verbose();

export const db = new sqlite3.Database(path.join(__dirname, 'farmer_mate.db'));

// Initialize tables if not exist
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin','owner','farmer')),
    approved INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS equipment (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    category TEXT,
    price_per_day REAL NOT NULL,
    image_base64 TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(owner_id) REFERENCES users(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farmer_id INTEGER NOT NULL,
    equipment_id INTEGER NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(farmer_id) REFERENCES users(id),
    FOREIGN KEY(equipment_id) REFERENCES equipment(id)
  )`);

  // Seed a default admin if not exists
  db.get("SELECT id FROM users WHERE role='admin' LIMIT 1", (err, row) => {
    if (err) return;
    if (!row) {
      // default admin: admin@example.com / admin123
      const password_hash = bcrypt.hashSync('admin123', 10);
      db.run(
        'INSERT INTO users (name, email, password_hash, role, approved) VALUES (?,?,?,?,?)',
        ['Admin', 'admin@example.com', password_hash, 'admin', 1]
      );
    }
  });
});

export default db;


