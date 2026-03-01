// MechParts - Frontend JavaScript
// Clean MongoDB Backend Integration

// Global Variables
let currentUser = null;
let currentUserType = null;
let currentToken = null;
let allProducts = [];
let allOrders = [];
let allCustomers = [];
let cart = []; // Shopping cart

// API Configuration - Dynamic URL detection for mobile access
function getAPIURL() {
    const hostname = window.location.hostname;
    
    // If accessing from phone (not localhost), use the actual IP
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return `http://${hostname}:5000/api`;
    } else {
        return `http://localhost:5000/api`;
    }
}

const API_URL = getAPIURL();

// Function to get the base URL for images
function getImageBaseURL() {
    const hostname = window.location.hostname;
    
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return `http://${hostname}:5000`;
    } else {
        return `http://localhost:5000`;
    }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
  // Debug info for mobile access
  console.log('=== MECHPARTS APP DEBUG INFO ===');
  console.log('Hostname:', window.location.hostname);
  console.log('API URL:', API_URL);
  console.log('Image Base URL:', getImageBaseURL());
  console.log('================================');
  
  setupEventListeners();
  checkExistingSession();
});

function setupEventListeners() {
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('addProductForm').addEventListener('submit', handleAddProduct);
  document.getElementById('editProductForm').addEventListener('submit', handleEditProduct);
  document.getElementById('addCustomerForm').addEventListener('submit', handleAddCustomer);
}

// ==================== SESSION MANAGEMENT ====================
function checkExistingSession() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  if (token && user) {
    currentToken = token;
    const userData = JSON.parse(user);
    currentUser = userData.username;
    currentUserType = userData.userType;

    document.getElementById('loginPage').classList.remove('active');

    if (currentUserType === 'owner') {
      document.getElementById('ownerPage').classList.add('active');
      document.getElementById('ownerName').textContent = currentUser;
      loadOwnerDashboard();
    } else {
      document.getElementById('customerPage').classList.add('active');
      document.getElementById('customerName').textContent = currentUser;
      loadCustomerDashboard();
    }
  }
}

// ==================== LOGIN ====================
async function handleLogin(e) {
  e.preventDefault();

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const errorDiv = document.getElementById('loginError');

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (data.success) {
      currentToken = data.token;
      currentUser = data.user.username;
      currentUserType = data.user.userType;

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      document.getElementById('loginPage').classList.remove('active');
      errorDiv.classList.remove('show');

      if (currentUserType === 'owner') {
        document.getElementById('ownerPage').classList.add('active');
        document.getElementById('ownerName').textContent = currentUser;
        loadOwnerDashboard();
      } else {
        document.getElementById('customerPage').classList.add('active');
        document.getElementById('customerName').textContent = currentUser;
        loadCustomerDashboard();
      }

      document.getElementById('loginForm').reset();
    } else {
      errorDiv.textContent = data.message || 'Invalid credentials';
      errorDiv.classList.add('show');
    }
  } catch (error) {
    errorDiv.textContent = 'Connection error: ' + error.message;
    errorDiv.classList.add('show');
  }
}

function logout() {
  currentUser = null;
  currentUserType = null;
  currentToken = null;

  localStorage.removeItem('token');
  localStorage.removeItem('user');

  document.getElementById('loginPage').classList.add('active');
  document.getElementById('ownerPage').classList.remove('active');
  document.getElementById('customerPage').classList.remove('active');

  document.getElementById('loginForm').reset();
}

// ==================== OWNER DASHBOARD ====================
function loadOwnerDashboard() {
  loadProducts();
  loadOrders();
  loadCustomers();
}

function switchOwnerTab(tabName) {
  document.querySelectorAll('#ownerPage .tab-content').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('#ownerPage .tab-btn').forEach(btn => btn.classList.remove('active'));

  if (tabName === 'products') {
    document.getElementById('productsTab').classList.add('active');
    document.querySelectorAll('#ownerPage .tab-btn')[0].classList.add('active');
    loadProducts();
  } else if (tabName === 'orders') {
    document.getElementById('ordersTab').classList.add('active');
    document.querySelectorAll('#ownerPage .tab-btn')[1].classList.add('active');
    loadOrders();
  } else if (tabName === 'customers') {
    document.getElementById('customersTab').classList.add('active');
    document.querySelectorAll('#ownerPage .tab-btn')[2].classList.add('active');
    loadCustomers();
  }
}

// ==================== PRODUCTS ====================
async function loadProducts() {
  try {
    const response = await fetch(`${API_URL}/products`, {
      headers: { 'Authorization': `Bearer ${currentToken}` }
    });

    const data = await response.json();

    if (data.success) {
      allProducts = data.products;
      displayProducts();
    }
  } catch (error) {
    console.error('Error loading products:', error);
    showNotification('Error loading products');
  }
}

function displayProducts() {
  const productsList = document.getElementById('productsList');
  productsList.innerHTML = '';

  if (allProducts.length === 0) {
    productsList.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📦</div><p>No products added yet</p></div>';
    return;
  }

  allProducts.forEach(product => {
    const card = createProductCard(product, 'owner');
    productsList.appendChild(card);
  });
}

function createProductCard(product, userType) {
  const card = document.createElement('div');
  card.className = 'product-card';

  // If product.image is a SHA-256 hash (64 hex chars) we serve it from /images/:hash
  let imageHtml = '<div style="font-size: 3em;">📦</div>';
  if (product.image) {
    const isHash = /^[a-f0-9]{64,65}$/i.test(product.image);
    const trimmedHash = product.image.substring(0, 64); // Trim to 64 chars if needed
    const imageBaseURL = getImageBaseURL();
    const src = isHash ? `${imageBaseURL}/images/${trimmedHash}` : product.image;
    imageHtml = `<img src="${src}" alt="${product.name}" style="max-width: 100%; max-height: 200px;" onerror="this.parentNode.innerHTML='<div style=&quot;font-size: 3em;&quot;>📦</div>'">`;
  }

  let actionsHtml = '';
  let stockHtml = '';

  if (userType === 'owner') {
    actionsHtml = `
      <div class="product-actions">
        <button class="btn btn-secondary btn-small" onclick="openEditProductModal('${product._id}')">Edit</button>
        <button class="btn btn-danger btn-small" onclick="deleteProduct('${product._id}')">Delete</button>
      </div>
    `;
    stockHtml = `<div class="product-stock">Stock: ${product.stock} units</div>`;
  } else {
    actionsHtml = `
      <div class="product-actions">
        <button class="btn btn-primary btn-small" onclick="openProductDetailsModal('${product._id}')">Add to Cart</button>
      </div>
    `;
  }

  card.innerHTML = `
    <div class="product-image">${imageHtml}</div>
    <div class="product-info">
      <div class="product-name">${product.name}</div>
      <div class="product-price">₹${product.price}</div>
      <div class="product-description">${product.description || 'No description'}</div>
      ${stockHtml}
      ${actionsHtml}
    </div>
  `;

  return card;
}

function openAddProductModal() {
  document.getElementById('addProductModal').classList.add('show');
}

function closeAddProductModal() {
  document.getElementById('addProductModal').classList.remove('show');
  document.getElementById('addProductForm').reset();
}

async function handleAddProduct(e) {
  e.preventDefault();
  const name = document.getElementById('productName').value;
  const price = parseFloat(document.getElementById('productPrice').value);
  const description = document.getElementById('productDescription').value;
  const stock = parseInt(document.getElementById('productStock').value);

  // Check for file input
  const fileInput = document.getElementById('productImageFile');
  const file = fileInput && fileInput.files && fileInput.files[0];

  // Build product payload
  const product = { name, price, description, stock };

  try {
    if (file) {
      // Validate JPEG only
      if (file.type !== 'image/jpeg' && !file.name.toLowerCase().endsWith('.jpg')) {
        showNotification('Only .jpg images are allowed');
        return;
      }

      // Read file bytes and compute SHA-256
      const arrayBuffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      // Read data URL (base64) to send to server for verification and saving
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      product.image = hashHex; // save hash in DB per requirement
      product.imageData = dataUrl; // send base64 so server can save file keyed by hash
    }

    const response = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      },
      body: JSON.stringify(product)
    });

    const data = await response.json();

    if (data.success) {
      closeAddProductModal();
      loadProducts();
      showNotification('Product added successfully!');
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error adding product:', error);
    showNotification('Error adding product');
  }
}

function openEditProductModal(productId) {
  const product = allProducts.find(p => p._id === productId);
  if (!product) return;

  document.getElementById('editProductId').value = product._id;
  document.getElementById('editProductName').value = product.name;
  document.getElementById('editProductPrice').value = product.price;
  document.getElementById('editProductDescription').value = product.description;
  document.getElementById('editProductStock').value = product.stock;

  document.getElementById('editProductModal').classList.add('show');
}

function closeEditProductModal() {
  document.getElementById('editProductModal').classList.remove('show');
  document.getElementById('editProductForm').reset();
}

async function handleEditProduct(e) {
  e.preventDefault();

  const productId = document.getElementById('editProductId').value;

  try {
    const response = await fetch(`${API_URL}/products/${productId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      },
      body: JSON.stringify({
        name: document.getElementById('editProductName').value,
        price: parseFloat(document.getElementById('editProductPrice').value),
        description: document.getElementById('editProductDescription').value,
        stock: parseInt(document.getElementById('editProductStock').value)
      })
    });

    const data = await response.json();

    if (data.success) {
      closeEditProductModal();
      loadProducts();
      showNotification('Product updated successfully!');
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error updating product:', error);
    showNotification('Error updating product');
  }
}

async function deleteProduct(productId) {
  if (confirm('Are you sure you want to delete this product?')) {
    try {
      const response = await fetch(`${API_URL}/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });

      const data = await response.json();

      if (data.success) {
        loadProducts();
        showNotification('Product deleted successfully!');
      } else {
        showNotification('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      showNotification('Error deleting product');
    }
  }
}

// ==================== ORDERS ====================
async function loadOrders() {
  try {
    const response = await fetch(`${API_URL}/orders`, {
      headers: { 'Authorization': `Bearer ${currentToken}` }
    });

    const data = await response.json();

    if (data.success) {
      allOrders = data.orders;
      displayOrders();
    }
  } catch (error) {
    console.error('Error loading orders:', error);
    showNotification('Error loading orders');
  }
}

function displayOrders() {
  const ordersList = document.getElementById('ordersList');
  ordersList.innerHTML = '';

  if (allOrders.length === 0) {
    ordersList.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📋</div><p>No orders yet</p></div>';
    return;
  }

  allOrders.forEach(order => {
    const card = createOrderCard(order, 'owner');
    ordersList.appendChild(card);
  });
}

function createOrderCard(order, userType) {
  const card = document.createElement('div');
  card.className = 'order-card';

  const itemsHtml = order.items.map(item => `
    <div class="order-item">
      <span>${item.productName} x${item.quantity}</span>
      <span>₹${item.price * item.quantity}</span>
    </div>
  `).join('');

  let actionsHtml = '';
  if (userType === 'owner') {
    if (order.status === 'pending') {
      actionsHtml = `
        <div class="order-actions">
          <button class="btn btn-success btn-small" data-action="confirm" data-id="${order._id}">Confirm</button>
          <button class="btn btn-danger btn-small" data-action="cancel" data-id="${order._id}">Cancel</button>
        </div>
      `;
    } else if (order.status === 'confirmed') {
      actionsHtml = `
        <div class="order-actions">
          <button class="btn btn-success btn-small" data-action="complete" data-id="${order._id}">Complete</button>
        </div>
      `;
    }
    // Add Delete button inline with other actions, with smaller size
    if (actionsHtml) {
      // If there are other actions, add delete button to the same div
      actionsHtml = actionsHtml.replace('</div>', `
        <button class="btn btn-danger btn-small" style="font-size: 0.8em; padding: 3px 8px;" data-action="delete" data-id="${order._id}">🗑️</button>
      </div>`);
    } else {
      // If no other actions, create a new div but keep it compact
      actionsHtml = `
        <div class="order-actions">
          <button class="btn btn-danger btn-small" style="font-size: 0.8em; padding: 3px 8px;" data-action="delete" data-id="${order._id}">🗑️</button>
        </div>
      `;
    }
  }

  const orderDate = new Date(order.date).toLocaleDateString();

  card.innerHTML = `
    <div class="order-header">
      <span class="order-id">Order #${order.orderId}</span>
      <span class="order-status status-${order.status}">${order.status.toUpperCase()}</span>
    </div>
    <div class="order-details">
      <p><strong>Customer:</strong> ${order.customerName}</p>
      <p><strong>Date:</strong> ${orderDate}</p>
      <p><strong>Total:</strong> ₹${order.totalAmount}</p>
    </div>
    <div class="order-items">${itemsHtml}</div>
    ${actionsHtml}
  `;

  // Attach event listeners to action buttons (avoid relying on global onclick)
  if (userType === 'owner') {
    const actionButtons = card.querySelectorAll('.order-actions button[data-action]');
    actionButtons.forEach(btn => {
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (action === 'confirm') return confirmOrder(id);
        if (action === 'cancel') return cancelOrder(id);
        if (action === 'complete') return completeOrder(id);
        if (action === 'delete') return deleteOrder(id);
      });
    });
  }

  return card;
}

async function confirmOrder(orderId) {
  try {
    const response = await fetch(`${API_URL}/orders/${orderId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      },
      body: JSON.stringify({ status: 'confirmed' })
    });

    const data = await response.json();

    if (data.success) {
      loadOrders();
      showNotification('Order confirmed!');
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error confirming order:', error);
    showNotification('Error confirming order');
  }
}

async function completeOrder(orderId) {
  try {
    const response = await fetch(`${API_URL}/orders/${orderId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      },
      body: JSON.stringify({ status: 'completed' })
    });

    const data = await response.json();

    if (data.success) {
      loadOrders();
      showNotification('Order completed!');
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error completing order:', error);
    showNotification('Error completing order');
  }
}

async function cancelOrder(orderId) {
  if (confirm('Cancel this order?')) {
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify({ status: 'cancelled' })
      });

      const data = await response.json();

      if (data.success) {
        loadOrders();
        showNotification('Order cancelled!');
      } else {
        showNotification('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      showNotification('Error cancelling order');
    }
  }
}

async function deleteOrder(orderId) {
  if (!confirm('Delete this order permanently?')) return;

  try {
    const response = await fetch(`${API_URL}/orders/${orderId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${currentToken}` }
    });

    const data = await response.json();

    if (data.success) {
      loadOrders();
      showNotification('Order deleted');
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error deleting order:', error);
    showNotification('Error deleting order');
  }
}

// ==================== CUSTOMERS ====================
async function loadCustomers() {
  try {
    const response = await fetch(`${API_URL}/users`, {
      headers: { 'Authorization': `Bearer ${currentToken}` }
    });

    const data = await response.json();

    if (data.success) {
      allCustomers = data.users;
      displayCustomers();
    }
  } catch (error) {
    console.error('Error loading customers:', error);
    showNotification('Error loading customers');
  }
}

function displayCustomers() {
  const customersList = document.getElementById('customersList');
  customersList.innerHTML = '';

  if (allCustomers.length === 0) {
    customersList.innerHTML = '<div class="empty-state"><div class="empty-state-icon">👥</div><p>No customers added yet</p></div>';
    return;
  }

  allCustomers.forEach(customer => {
    const card = document.createElement('div');
    card.className = 'customer-card';

    const createdDate = new Date(customer.createdDate).toLocaleDateString();

    card.innerHTML = `
      <div class="customer-info">
        <p><span class="customer-label">Username:</span> ${customer.username}</p>
        <p><span class="customer-label">Email:</span> ${customer.email}</p>
        <p><span class="customer-label">Phone:</span> ${customer.phone}</p>
        <p><span class="customer-label">Address:</span> ${customer.address}</p>
        <p><span class="customer-label">Created:</span> ${createdDate}</p>
      </div>
      <div class="customer-actions">
        <button class="btn btn-danger btn-small" onclick="deleteCustomer('${customer._id}')">Delete</button>
      </div>
    `;

    customersList.appendChild(card);
  });
}

function openAddCustomerModal() {
  document.getElementById('addCustomerModal').classList.add('show');
}

function closeAddCustomerModal() {
  document.getElementById('addCustomerModal').classList.remove('show');
  document.getElementById('addCustomerForm').reset();
}

async function handleAddCustomer(e) {
  e.preventDefault();

  const customer = {
    username: document.getElementById('customerUsername').value,
    password: document.getElementById('customerPassword').value,
    userType: 'customer',
    email: document.getElementById('customerEmail').value,
    phone: document.getElementById('customerPhone').value,
    address: document.getElementById('customerAddress').value
  };

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer)
    });

    const data = await response.json();

    if (data.success) {
      closeAddCustomerModal();
      loadCustomers();
      showNotification(`Customer "${customer.username}" added successfully!`);
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error adding customer:', error);
    showNotification('Error adding customer');
  }
}

async function deleteCustomer(customerId) {
  if (confirm('Delete this customer?')) {
    try {
      const response = await fetch(`${API_URL}/users/${customerId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });

      const data = await response.json();

      if (data.success) {
        loadCustomers();
        showNotification('Customer deleted!');
      } else {
        showNotification('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error deleting customer:', error);
      showNotification('Error deleting customer');
    }
  }
}

// ==================== CUSTOMER DASHBOARD ====================
function loadCustomerDashboard() {
  loadCustomerProducts();
  loadCustomerOrders();
}

function switchCustomerTab(tabName) {
  document.querySelectorAll('#customerPage .tab-content').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('#customerPage .tab-btn').forEach(btn => btn.classList.remove('active'));

  if (tabName === 'browse') {
    document.getElementById('browseTab').classList.add('active');
    document.querySelectorAll('#customerPage .tab-btn')[0].classList.add('active');
    loadCustomerProducts();
  } else if (tabName === 'orders') {
    document.getElementById('myOrdersTab').classList.add('active');
    document.querySelectorAll('#customerPage .tab-btn')[1].classList.add('active');
    loadCustomerOrders();
  }
}

async function loadCustomerProducts() {
  try {
    const response = await fetch(`${API_URL}/products`, {
      headers: { 'Authorization': `Bearer ${currentToken}` }
    });

    const data = await response.json();

    if (data.success) {
      allProducts = data.products;
      displayCustomerProducts();
    }
  } catch (error) {
    console.error('Error loading products:', error);
    showNotification('Error loading products');
  }
}

function displayCustomerProducts() {
  const partsGrid = document.getElementById('partsGrid');
  partsGrid.innerHTML = '';

  if (allProducts.length === 0) {
    partsGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📦</div><p>No parts available</p></div>';
    return;
  }

  allProducts.forEach(product => {
    const card = createProductCard(product, 'customer');
    partsGrid.appendChild(card);
  });
}

async function loadCustomerOrders() {
  try {
    const userData = JSON.parse(localStorage.getItem('user'));
    const response = await fetch(`${API_URL}/orders/customer/${userData.id}`, {
      headers: { 'Authorization': `Bearer ${currentToken}` }
    });

    const data = await response.json();

    if (data.success) {
      allOrders = data.orders;
      displayCustomerOrders();
    }
  } catch (error) {
    console.error('Error loading orders:', error);
    showNotification('Error loading orders');
  }
}

function displayCustomerOrders() {
  const myOrdersList = document.getElementById('myOrdersList');
  myOrdersList.innerHTML = '';

  if (allOrders.length === 0) {
    myOrdersList.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📋</div><p>No orders yet</p></div>';
    return;
  }

  allOrders.forEach(order => {
    const card = createOrderCard(order, 'customer');
    myOrdersList.appendChild(card);
  });
}

function openProductDetailsModal(productId) {
  const product = allProducts.find(p => p._id === productId);
  if (!product) return;

  document.getElementById('detailsProductName').textContent = product.name;

  // Support image stored as SHA-256 hash (64 hex chars) saved server-side, or a direct URL
  let imageHtml = '<div style="font-size: 3em; display: flex; align-items: center; justify-content: center; height: 100%;">📦</div>';
  if (product.image) {
    const isHash = /^[a-f0-9]{64,65}$/i.test(product.image);
    const trimmedHash = product.image.substring(0, 64); // Trim to 64 chars if needed
    const imageBaseURL = getImageBaseURL();
    const src = isHash ? `${imageBaseURL}/images/${trimmedHash}` : product.image;
    imageHtml = `<img src="${src}" alt="${product.name}" style="max-width: 100%; max-height: 300px;" onerror="this.parentNode.innerHTML='<div style=&quot;font-size: 3em; display: flex; align-items: center; justify-content: center; height: 100%;&quot;>📦</div>'">`;
  }

  const content = document.getElementById('productDetailsContent');
  content.innerHTML = `
    <div class="product-details-image">${imageHtml}</div>
    <div class="product-details-info">
      <p><strong>Price:</strong> <span class="product-details-price">₹${product.price}</span></p>
      <p><strong>Description:</strong> ${product.description || 'No description'}</p>
      <p><strong>Stock:</strong> ${product.stock} units</p>
      <div class="quantity-selector">
        <button onclick="decreaseQuantity()">-</button>
        <input type="number" id="orderQuantity" value="1" min="1" max="${product.stock}">
        <button onclick="increaseQuantity(${product.stock})">+</button>
      </div>
      <div class="product-details-actions">
        <button class="btn btn-secondary" onclick="addToCart('${product._id}')">Add to Cart</button>
        <button class="btn btn-primary" onclick="placeOrder('${product._id}')">Order Now</button>
      </div>
    </div>
  `;

  document.getElementById('productDetailsModal').classList.add('show');
}

function closeProductDetailsModal() {
  document.getElementById('productDetailsModal').classList.remove('show');
}

function closeOrderDetailsModal() {
  document.getElementById('orderDetailsModal').classList.remove('show');
}

function decreaseQuantity() {
  const input = document.getElementById('orderQuantity');
  if (input.value > 1) {
    input.value = parseInt(input.value) - 1;
  }
}

function increaseQuantity(maxStock) {
  const input = document.getElementById('orderQuantity');
  if (parseInt(input.value) < maxStock) {
    input.value = parseInt(input.value) + 1;
  }
}

async function placeOrder(productId) {
  const product = allProducts.find(p => p._id === productId);
  const quantity = parseInt(document.getElementById('orderQuantity').value);

  if (quantity > product.stock) {
    alert('Not enough stock!');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      },
      body: JSON.stringify({
        items: [{
          productId: product._id,
          productName: product.name,
          quantity: quantity,
          price: product.price
        }],
        totalAmount: product.price * quantity
      })
    });

    const data = await response.json();

    if (data.success) {
      closeProductDetailsModal();
      loadCustomerProducts();
      loadCustomerOrders();
      showNotification('Order placed successfully!');
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error placing order:', error);
    showNotification('Error placing order');
  }
}

// ==================== UTILITIES ====================
function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background-color: #06A77D;
    color: white;
    padding: 15px 20px;
    border-radius: 5px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    z-index: 2000;
    animation: slideIn 0.3s;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => notification.remove(), 3000);
}
function addToCart(productId) {
  const product = allProducts.find(p => p._id === productId);
  if (!product) return;

  const qtyInput = document.getElementById('orderQuantity');
  const quantity = qtyInput ? parseInt(qtyInput.value) : 1;

  if (quantity > product.stock) {
    alert('Not enough stock!');
    return;
  }

  // try to find existing item
  const existingIndex = cart.findIndex(item => item.productId === productId);
  if (existingIndex > -1) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({
      productId: product._id,
      productName: product.name,
      price: product.price,
      quantity: quantity
    });
  }

  updateCartUI();
  showNotification(`${product.name} added to cart`);
}

function openCartModal() {
  updateCartUI();
  document.getElementById('cartModal').classList.add('show');
}

function closeCartModal() {
  document.getElementById('cartModal').classList.remove('show');
}

function updateCartUI() {
  const cartItemsDiv = document.getElementById('cartItems');
  const cartTotalSpan = document.getElementById('cartTotal');
  const cartCountSpan = document.getElementById('cartCount');

  cartItemsDiv.innerHTML = '';

  if (cart.length === 0) {
    cartItemsDiv.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🛒</div><p>Your cart is empty</p></div>';
    cartTotalSpan.textContent = '0';
    if (cartCountSpan) cartCountSpan.textContent = '0';
    return;
  }

  let total = 0;
  cart.forEach((item, idx) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';
    itemEl.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-name">${item.productName}</div>
        <div class="cart-item-qty">Qty: ${item.quantity}</div>
      </div>
      <div class="cart-item-actions">
        <div class="cart-item-price">₹${itemTotal}</div>
        <button class="btn btn-danger btn-small" onclick="removeCartItem(${idx})">Remove</button>
      </div>
    `;

    cartItemsDiv.appendChild(itemEl);
  });

  cartTotalSpan.textContent = total.toFixed(2);
  if (cartCountSpan) cartCountSpan.textContent = cart.length;
}

function removeCartItem(index) {
  if (index >= 0 && index < cart.length) {
    cart.splice(index, 1);
    updateCartUI();
  }
}

async function checkoutCart() {
  if (cart.length === 0) {
    alert('Your cart is empty');
    return;
  }

  // Validate stock before checkout
  for (const cItem of cart) {
    const prod = allProducts.find(p => p._id === cItem.productId);
    if (!prod || cItem.quantity > prod.stock) {
      alert(`Not enough stock for ${cItem.productName}`);
      return;
    }
  }

  const items = cart.map(i => ({
    productId: i.productId,
    productName: i.productName,
    quantity: i.quantity,
    price: i.price
  }));

  const totalAmount = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  try {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      },
      body: JSON.stringify({ items, totalAmount })
    });

    const data = await response.json();

    if (data.success) {
      cart = [];
      updateCartUI();
      closeCartModal();
      loadCustomerProducts();
      loadCustomerOrders();
      showNotification('Order placed successfully!');
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error checking out cart:', error);
    showNotification('Error placing order');
  }
}

//
