// MechParts - Frontend JavaScript with MongoDB Backend
// This version connects to the Node.js/Express/MongoDB backend

// Global Variables
let currentUser = null;
let currentUserType = null;
let currentToken = null;
let allProducts = [];
let allOrders = [];
let allCustomers = [];

// API Base URL
const API_URL = 'http://localhost:5000/api';

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
  setupEventListeners();
  checkExistingSession();
});

function setupEventListeners() {
  // Login Form
  document.getElementById('loginForm').addEventListener('submit', handleLogin);

  // Add Product Form
  document.getElementById('addProductForm').addEventListener('submit', handleAddProduct);

  // Edit Product Form
  document.getElementById('editProductForm').addEventListener('submit', handleEditProduct);

  // Add Customer Form
  document.getElementById('addCustomerForm').addEventListener('submit', handleAddCustomer);

  // Product Image Preview
  document.getElementById('productImage').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(event) {
        document.getElementById('productImage').dataset.base64 = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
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

// ==================== LOGIN FUNCTIONALITY ====================
async function handleLogin(e) {
  e.preventDefault();

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const errorDiv = document.getElementById('loginError');

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (data.success) {
      // Store token and user info
      currentToken = data.token;
      currentUser = data.user.username;
      currentUserType = data.user.userType;

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Hide login page and show appropriate dashboard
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

  // Hide all pages
  document.getElementById('loginPage').classList.add('active');
  document.getElementById('ownerPage').classList.remove('active');
  document.getElementById('customerPage').classList.remove('active');

  // Clear forms
  document.getElementById('loginForm').reset();
  document.getElementById('addProductForm').reset();
  document.getElementById('addCustomerForm').reset();
}

// ==================== OWNER DASHBOARD ====================
function loadOwnerDashboard() {
  loadProducts();
  loadOrders();
  loadCustomers();
}

function switchOwnerTab(tabName) {
  document.querySelectorAll('#ownerPage .tab-content').forEach(tab => {
    tab.classList.remove('active');
  });

  document.querySelectorAll('#ownerPage .tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });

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

// ==================== PRODUCTS MANAGEMENT ====================
async function loadProducts() {
  try {
    const response = await fetch(`${API_URL}/products`, {
      headers: {
        'Authorization': `Bearer ${currentToken}`
      }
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
    const productCard = createProductCard(product, 'owner');
    productsList.appendChild(productCard);
  });
}

function createProductCard(product, userType) {
  const card = document.createElement('div');
  card.className = 'product-card';

  const imageHtml = product.image
    ? `<img src="data:image/jpeg;base64,${product.image}" alt="${product.name}">`
    : '<div style="font-size: 3em;">📦</div>';

  let actionsHtml = '';
  if (userType === 'owner') {
    actionsHtml = `
      <div class="product-actions">
        <button class="btn btn-secondary btn-small" onclick="openEditProductModal('${product._id}')">Edit</button>
        <button class="btn btn-danger btn-small" onclick="deleteProduct('${product._id}')">Delete</button>
      </div>
    `;
  } else {
    actionsHtml = `
      <div class="product-actions">
        <button class="btn btn-primary btn-small" onclick="openProductDetailsModal('${product._id}')">View & Order</button>
      </div>
    `;
  }

  card.innerHTML = `
    <div class="product-image">
      ${imageHtml}
    </div>
    <div class="product-info">
      <div class="product-name">${product.name}</div>
      <div class="product-price">₹${product.price}</div>
      <div class="product-description">${product.description || 'No description'}</div>
      <div class="product-stock">Stock: ${product.stock} units</div>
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

  const formData = new FormData();
  formData.append('name', document.getElementById('productName').value);
  formData.append('price', document.getElementById('productPrice').value);
  formData.append('description', document.getElementById('productDescription').value);
  formData.append('stock', document.getElementById('productStock').value);

  const imageFile = document.getElementById('productImage').files[0];
  if (imageFile) {
    formData.append('image', imageFile);
  }

  try {
    const response = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${currentToken}`
      },
      body: formData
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
        headers: {
          'Authorization': `Bearer ${currentToken}`
        }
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

// ==================== ORDERS MANAGEMENT ====================
async function loadOrders() {
  try {
    const response = await fetch(`${API_URL}/orders`, {
      headers: {
        'Authorization': `Bearer ${currentToken}`
      }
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
    const orderCard = createOrderCard(order, 'owner');
    ordersList.appendChild(orderCard);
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
          <button class="btn btn-success btn-small" onclick="confirmOrder('${order._id}')">Confirm Order</button>
          <button class="btn btn-danger btn-small" onclick="cancelOrder('${order._id}')">Cancel</button>
        </div>
      `;
    } else if (order.status === 'confirmed') {
      actionsHtml = `
        <div class="order-actions">
          <button class="btn btn-success btn-small" onclick="completeOrder('${order._id}')">Mark Complete</button>
        </div>
      `;
    }
  } else {
    actionsHtml = `
      <div class="order-actions">
        <button class="btn btn-secondary btn-small" onclick="viewOrderDetails('${order._id}')">View Details</button>
      </div>
    `;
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
      <p><strong>Total Amount:</strong> ₹${order.totalAmount}</p>
    </div>
    <div class="order-items">
      ${itemsHtml}
    </div>
    ${actionsHtml}
  `;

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
      showNotification('Order marked as completed!');
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error completing order:', error);
    showNotification('Error completing order');
  }
}

async function cancelOrder(orderId) {
  if (confirm('Are you sure you want to cancel this order?')) {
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

function viewOrderDetails(orderId) {
  const order = allOrders.find(o => o._id === orderId);
  if (!order) return;

  const itemsHtml = order.items.map(item => `
    <div class="order-item">
      <span>${item.productName}</span>
      <span>Qty: ${item.quantity}</span>
      <span>₹${item.price * item.quantity}</span>
    </div>
  `).join('');

  const content = document.getElementById('orderDetailsContent');
  content.innerHTML = `
    <div class="order-details">
      <p><strong>Order ID:</strong> ${order.orderId}</p>
      <p><strong>Customer:</strong> ${order.customerName}</p>
      <p><strong>Date:</strong> ${new Date(order.date).toLocaleDateString()}</p>
      <p><strong>Status:</strong> <span class="order-status status-${order.status}">${order.status.toUpperCase()}</span></p>
      <p><strong>Notes:</strong> ${order.notes || 'No notes'}</p>
    </div>
    <div class="order-items">
      <h4>Items:</h4>
      ${itemsHtml}
    </div>
    <div class="order-details">
      <p><strong>Total Amount:</strong> ₹${order.totalAmount}</p>
    </div>
  `;

  document.getElementById('orderDetailsModal').classList.add('show');
}

function closeOrderDetailsModal() {
  document.getElementById('orderDetailsModal').classList.remove('show');
}

// ==================== CUSTOMERS MANAGEMENT ====================
async function loadCustomers() {
  try {
    const response = await fetch(`${API_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${currentToken}`
      }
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
    const customerCard = document.createElement('div');
    customerCard.className = 'customer-card';

    const createdDate = new Date(customer.createdDate).toLocaleDateString();

    customerCard.innerHTML = `
      <div class="customer-info">
        <p><span class="customer-label">Username:</span> ${customer.username}</p>
        <p><span class="customer-label">Email:</span> ${customer.email}</p>
        <p><span class="customer-label">Phone:</span> ${customer.phone}</p>
        <p><span class="customer-label">Created:</span> ${createdDate}</p>
      </div>
      <div class="customer-actions">
        <button class="btn btn-danger btn-small" onclick="deleteCustomer('${customer._id}')">Delete</button>
      </div>
    `;

    customersList.appendChild(customerCard);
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

  const username = document.getElementById('customerUsername').value;
  const password = document.getElementById('customerPassword').value;
  const email = document.getElementById('customerEmail').value;
  const phone = document.getElementById('customerPhone').value;

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username,
        password,
        userType: 'customer',
        email,
        phone
      })
    });

    const data = await response.json();

    if (data.success) {
      closeAddCustomerModal();
      loadCustomers();
      showNotification(`Customer "${username}" added successfully!`);
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error adding customer:', error);
    showNotification('Error adding customer');
  }
}

async function deleteCustomer(customerId) {
  if (confirm('Are you sure you want to delete this customer?')) {
    try {
      const response = await fetch(`${API_URL}/users/${customerId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${currentToken}`
        }
      });

      const data = await response.json();

      if (data.success) {
        loadCustomers();
        showNotification('Customer deleted successfully!');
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
  document.querySelectorAll('#customerPage .tab-content').forEach(tab => {
    tab.classList.remove('active');
  });

  document.querySelectorAll('#customerPage .tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });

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
      headers: {
        'Authorization': `Bearer ${currentToken}`
      }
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
    const productCard = createProductCard(product, 'customer');
    partsGrid.appendChild(productCard);
  });
}

async function loadCustomerOrders() {
  try {
    const userData = JSON.parse(localStorage.getItem('user'));
    const response = await fetch(`${API_URL}/orders/customer/${userData.id}`, {
      headers: {
        'Authorization': `Bearer ${currentToken}`
      }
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
    const orderCard = createOrderCard(order, 'customer');
    myOrdersList.appendChild(orderCard);
  });
}

function openProductDetailsModal(productId) {
  const product = allProducts.find(p => p._id === productId);
  if (!product) return;

  document.getElementById('detailsProductName').textContent = product.name;

  const imageHtml = product.image
    ? `<img src="data:image/jpeg;base64,${product.image}" alt="${product.name}">`
    : '<div style="font-size: 3em; display: flex; align-items: center; justify-content: center; height: 100%;">📦</div>';

  const content = document.getElementById('productDetailsContent');
  content.innerHTML = `
    <div class="product-details-image">
      ${imageHtml}
    </div>
    <div class="product-details-info">
      <p><strong>Price:</strong> <span class="product-details-price">₹${product.price}</span></p>
      <p><strong>Description:</strong> ${product.description || 'No description'}</p>
      <p><strong>Stock Available:</strong> ${product.stock} units</p>
      <div class="quantity-selector">
        <button onclick="decreaseQuantity()">-</button>
        <input type="number" id="orderQuantity" value="1" min="1" max="${product.stock}">
        <button onclick="increaseQuantity(${product.stock})">+</button>
      </div>
      <button class="btn btn-primary" onclick="placeOrder('${product._id}')">Place Order</button>
    </div>
  `;

  document.getElementById('productDetailsModal').classList.add('show');
}

function closeProductDetailsModal() {
  document.getElementById('productDetailsModal').classList.remove('show');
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
    alert('Not enough stock available!');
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
      showNotification('Order placed successfully! Waiting for owner confirmation.');
    } else {
      showNotification('Error: ' + data.message);
    }
  } catch (error) {
    console.error('Error placing order:', error);
    showNotification('Error placing order');
  }
}

// ==================== UTILITY FUNCTIONS ====================
function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background-color: var(--success-color);
    color: white;
    padding: 15px 20px;
    border-radius: 5px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    z-index: 2000;
    animation: slideIn 0.3s;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Close modals when clicking outside
window.onclick = function(event) {
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    if (event.target === modal) {
      modal.classList.remove('show');
    }
  });
};
