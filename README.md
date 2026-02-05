# Marketplace App

A full-stack Node.js marketplace where users can upload items for sale and add items to a shopping cart.

## Features

- ✅ Upload items with title, description, price, and image
- ✅ Browse all available items in a responsive grid
- ✅ Add items to cart with session persistence
- ✅ Remove items from cart
- ✅ Real-time cart total calculation
- ✅ SQLite database for persistent item storage
- ✅ File upload handling with multer

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Open in browser:**
   ```
   http://localhost:3000
   ```

## How to Use

1. **Upload an Item:**
   - Fill in the "Sell an Item" form with title, price, and optional description/image
   - Click "Add Item for Sale"
   - Item appears in the available items list

2. **Browse Items:**
   - View all uploaded items in the main grid
   - Each item shows the image (if uploaded), title, description, and price

3. **Add to Cart:**
   - Click "Add to Cart" on any item
   - Item appears in the cart sidebar with quantity and subtotal
   - Cart total updates automatically

4. **Remove from Cart:**
   - Click "Remove" on any cart item to delete it

## Technical Stack

- **Backend:** Node.js + Express.js
- **Database:** SQLite3
- **File Upload:** Multer
- **Session:** express-session
- **Frontend:** Vanilla HTML/CSS/JavaScript

## Project Structure

```
.
├── server.js          # Express server setup
├── db.js              # SQLite database helpers
├── package.json       # Dependencies
├── public/
│   ├── index.html     # Main page
│   ├── app.js         # Client-side logic
│   └── styles.css     # Styling
└── uploads/           # Uploaded item images (auto-created)
```

## Notes

- Uploaded images are stored in the `uploads/` folder
- Items are persisted in `data.db` SQLite database
- Cart is stored in session memory and cleared on server restart
- Default port is 3000 (change via `PORT` environment variable)

## Future Enhancements

- User authentication
- Persistent cart storage
- Payment integration
- Order history
- Item reviews and ratings
- Search and filtering
