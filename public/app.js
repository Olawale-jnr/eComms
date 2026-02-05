async function fetchJSON(path, opts) {
  const r = await fetch(path, opts);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

function escapeHtml(s) {
  if (!s) return '';
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

async function loadItems() {
  try {
    const items = await fetchJSON('/api/items');
    const container = document.getElementById('itemsList');
    container.innerHTML = '';
    if (items.length === 0) {
      container.innerHTML = '<p style="grid-column: 1/-1;">No items available yet.</p>';
      return;
    }
    items.forEach(it => {
      const el = document.createElement('div');
      el.className = 'item-card';
      el.innerHTML = `
        <div class="item-image">
          ${it.image_path ? `<img src="${it.image_path}" alt="${escapeHtml(it.title)}">` : '<div class="no-image">No Image</div>'}
        </div>
        <h3>${escapeHtml(it.title)}</h3>
        <p class="description">${escapeHtml(it.description || '')}</p>
        <p class="price">$${Number(it.price).toFixed(2)}</p>
        <button class="add-btn" data-id="${it.id}">Add to Cart</button>
      `;
      el.querySelector('.add-btn').addEventListener('click', () => addToCart(it.id));
      container.appendChild(el);
    });
  } catch (err) {
    console.error('Load items error:', err);
  }
}

// Auth / header helpers
async function loadUser() {
  try {
    const user = await fetchJSON('/api/me');
    const signin = document.getElementById('nav-signin');
    const signout = document.getElementById('nav-signout');
    if (!signin || !signout) return;
    if (user) {
      signin.style.display = 'none';
      signout.style.display = 'inline-block';
      signout.textContent = 'Sign out (' + user.username + ')';
    } else {
      signin.style.display = 'inline-block';
      signout.style.display = 'none';
    }
  } catch (err) {
    console.error('loadUser error', err);
  }
}

document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'nav-signout') {
    e.preventDefault();
    fetch('/api/signout', { method: 'POST' }).then(() => { loadUser(); window.location = '/'; });
  }
});

async function goToCheckoutOrSignin() {
  try {
    const me = await fetchJSON('/api/me');
    if (!me) {
      // redirect to signin with return
      window.location = '/signin.html?next=/checkout.html';
      return;
    }
    window.location = '/checkout.html';
  } catch (err) {
    window.location = '/signin.html?next=/checkout.html';
  }
}

async function addToCart(id) {
  try {
    await fetchJSON('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: id })
    });
    await loadCart();
  } catch (err) {
    console.error('Add to cart error:', err);
  }
}

async function loadCart() {
  try {
    const cart = await fetchJSON('/api/cart');
    const c = document.getElementById('cartList');
    const total = document.getElementById('cartTotal');
    
    c.innerHTML = '';
    let cartTotal = 0;
    
    if (cart.length === 0) {
      c.innerHTML = '<p style="text-align: center; color: #999;">Cart is empty</p>';
      total.textContent = '0.00';
      return;
    }
    
    cart.forEach(item => {
      cartTotal += item.price * item.quantity;
      const el = document.createElement('div');
      el.className = 'cart-item';
      el.innerHTML = `
        <div class="cart-item-info">
          <strong>${escapeHtml(item.title)}</strong>
          <span class="quantity">x ${item.quantity}</span>
          <span class="item-price">$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
        <button class="remove-btn" data-id="${item.id}">Remove</button>
      `;
      el.querySelector('.remove-btn').addEventListener('click', async () => {
        await fetchJSON('/api/cart/' + item.id, { method: 'DELETE' });
        await loadCart();
      });
      c.appendChild(el);
    });
    
    total.textContent = cartTotal.toFixed(2);
  } catch (err) {
    console.error('Load cart error:', err);
  }
}

document.getElementById('uploadForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const f = e.target;
    const fd = new FormData();
    fd.append('title', f.title.value);
    fd.append('description', f.description.value);
    fd.append('price', f.price.value || 0);
    if (f.image.files[0]) fd.append('image', f.image.files[0]);
    
    const res = await fetch('/api/items', { method: 'POST', body: fd });
    if (!res.ok) throw new Error(await res.text());
    
    f.reset();
    await loadItems();
  } catch (err) {
    console.error('Upload error:', err);
    alert('Error uploading item: ' + err.message);
  }
});

loadItems();
loadCart();
loadUser();

// Add checkout link behavior from header nav
const navCheckout = document.getElementById('nav-checkout');
if (navCheckout) {
  navCheckout.addEventListener('click', (e) => { e.preventDefault(); goToCheckoutOrSignin(); });
}
