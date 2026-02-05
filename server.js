const express = require('express');
const cors = require('cors');
const session = require('express-session');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({ secret: 'marketplace-secret', resave: false, saveUninitialized: true }));

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const name = Date.now() + '-' + file.originalname.replace(/\s+/g, '-');
    cb(null, name);
  }
});
const upload = multer({ storage });

app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static(path.join(__dirname, 'public')));

// Simple auth middleware
function requireAuth(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'unauthenticated' });
  next();
}

// Auth endpoints
app.post('/api/signin', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username) return res.status(400).json({ error: 'username required' });
    let user = await db.getUserByUsername(username);
    if (!user) {
      const id = await db.insertUser({ username, password: password || '' });
      user = await db.getUserById(id);
    } else {
      if ((user.password || '') !== (password || '')) return res.status(401).json({ error: 'invalid credentials' });
    }
    req.session.userId = user.id;
    res.json({ id: user.id, username: user.username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/signout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/me', async (req, res) => {
  if (!req.session.userId) return res.json(null);
  const user = await db.getUserById(req.session.userId);
  res.json(user);
});

// Checkout - requires authentication
app.post('/api/checkout', requireAuth, async (req, res) => {
  try {
    const cart = req.session.cart || {};
    const itemIds = Object.keys(cart).map(id => Number(id));
    const items = await db.getItemsByIds(itemIds);
    // In a real app we'd create an order. Here we just clear the cart and return a fake order id.
    req.session.cart = {};
    res.json({ ok: true, orderId: Date.now(), items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all items
app.get('/api/items', async (req, res) => {
  try {
    const items = await db.allItems();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload new item
app.post('/api/items', upload.single('image'), async (req, res) => {
  try {
    const { title, description, price } = req.body;
    const image_path = req.file ? `/uploads/${path.basename(req.file.path)}` : null;
    const id = await db.insertItem({ title, description, price: Number(price || 0), image_path });
    const item = await db.getItem(id);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get cart
app.get('/api/cart', async (req, res) => {
  const cart = req.session.cart || {};
  const itemIds = Object.keys(cart).map(id => Number(id));
  try {
    const items = await db.getItemsByIds(itemIds);
    const full = items.map(it => ({ ...it, quantity: cart[it.id] }));
    res.json(full);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add to cart
app.post('/api/cart', async (req, res) => {
  const { itemId, quantity = 1 } = req.body;
  if (!req.session.cart) req.session.cart = {};
  const id = Number(itemId);
  req.session.cart[id] = (req.session.cart[id] || 0) + Number(quantity);
  res.json({ ok: true });
});

// Remove from cart
app.delete('/api/cart/:itemId', (req, res) => {
  if (!req.session.cart) req.session.cart = {};
  const id = Number(req.params.itemId);
  delete req.session.cart[id];
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✓ Server running at http://localhost:${PORT}`);
});
