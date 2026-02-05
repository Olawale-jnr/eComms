const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, 'data.db');
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) console.error('DB connection error:', err);
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      price REAL DEFAULT 0,
      image_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT DEFAULT ''
    )
  `);
});

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

module.exports = {
  insertItem: async ({ title, description, price, image_path }) => {
    const id = await run(
      'INSERT INTO items (title, description, price, image_path) VALUES (?, ?, ?, ?)',
      [title, description, price, image_path]
    );
    return id;
  },
  getItem: async (id) => await get('SELECT * FROM items WHERE id = ?', [id]),
  allItems: async () => await all('SELECT * FROM items ORDER BY created_at DESC', []),
  getItemsByIds: async (ids) => {
    if (!ids || ids.length === 0) return [];
    const placeholders = ids.map(() => '?').join(',');
    return await all(`SELECT * FROM items WHERE id IN (${placeholders})`, ids);
  }
  ,
  // Users
  insertUser: async ({ username, password }) => {
    const id = await run('INSERT INTO users (username, password) VALUES (?, ?)', [username, password]);
    return id;
  },
  getUserByUsername: async (username) => await get('SELECT * FROM users WHERE username = ?', [username]),
  getUserById: async (id) => await get('SELECT id, username FROM users WHERE id = ?', [id])
};
