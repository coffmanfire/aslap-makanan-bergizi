const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Create tables
db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Schools table
  db.run(`CREATE TABLE IF NOT EXISTS schools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    principal TEXT,
    latitude REAL,
    longitude REAL,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Students table
  db.run(`CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school_id INTEGER,
    name TEXT,
    gender TEXT,
    grade TEXT,
    has_allergy BOOLEAN DEFAULT 0,
    allergy_description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(school_id) REFERENCES schools(id)
  )`);

  // Monitoring table
  db.run(`CREATE TABLE IF NOT EXISTS monitoring (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT DEFAULT CURRENT_DATE,
    cooked_portions INTEGER DEFAULT 0,
    packed_portions INTEGER DEFAULT 0,
    delivered_portions INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Berita Acara table
  db.run(`CREATE TABLE IF NOT EXISTS berita_acara (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school_id INTEGER,
    portions_delivered INTEGER,
    received_by TEXT,
    delivered_by TEXT,
    delivery_date TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(school_id) REFERENCES schools(id)
  )`);

  // Insert default data
  const bcrypt = require('bcryptjs');
  const defaultPassword = bcrypt.hashSync('password123', 10);
  
  db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES 
    ('admin', ?, 'aslap'),
    ('masak', ?, 'masak'),
    ('packing', ?, 'packing'),
    ('driver', ?, 'driver')`, [defaultPassword, defaultPassword, defaultPassword, defaultPassword]);

  db.run(`INSERT OR IGNORE INTO schools (name, principal, address, latitude, longitude) VALUES 
    ('SDN Merdeka 01', 'Budi Santoso', 'Jl. Merdeka No. 1', -6.2088, 106.8456),
    ('SDN Bahagia 02', 'Siti Aminah', 'Jl. Bahagia No. 2', -6.2297, 106.8224),
    ('SDN Cerdas 03', 'Ahmad Wijaya', 'Jl. Cerdas No. 3', -6.1945, 106.8229)`);

  db.run(`INSERT OR IGNORE INTO students (school_id, name, gender, grade, has_allergy, allergy_description) VALUES 
    (1, 'Andi Pratama', 'Laki-laki', '4A', 0, NULL),
    (1, 'Sari Indah', 'Perempuan', '4A', 1, 'Alergi seafood'),
    (2, 'Rina Melati', 'Perempuan', '5B', 0, NULL),
    (3, 'Dodi Kurniawan', 'Laki-laki', '6A', 1, 'Alergi kacang')`);
});

module.exports = db;