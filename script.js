// Global Variables
let currentUser = null;
let currentUserType = null;
let currentToken = null;
let allProducts = [];
let allOrders = [];
let allCustomers = [];

// API Base URL - Dynamic detection for mobile access
function getAPIBaseURL() {
    const hostname = window.location.hostname;
    const port = window.location.port || '5000';
    
    // If accessing from phone (not localhost), use the actual IP
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return `http://${hostname}:5000/api`;
    } else {
        return `http://localhost:5000/api`;
    }
}

const API_BASE_URL = getAPIBaseURL();

// Function to get the base URL for images
function getImageBaseURL() {
    const hostname = window.location.hostname;
    const port = window.location.port;
    
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        // Use actual IP for phone access
        return `http://${hostname}:5000`;
    } else {
        return `http://localhost:5000`;
    }
}

// Demo Data (for testing without backend)
const demoUsers = {
    'owner': { password: 'owner123', type: 'owner', name: 'Owner Admin' },
    'customer': { password: 'customer123', type: 'customer', name: 'John Doe' }
};

const demoProducts = [
    {
        id: '1',
        name: 'Bearing 6205',
        price: 500,
        description: 'Deep groove ball bearing',
        stock: 50,
        image: null
    },
    {
        id: '2',
        name: 'Pulley 100mm',
        price: 800,
        description: 'Aluminum pulley for belt drive',
        stock: 30,
        image: null
    },
    {
        id: '3',
        name: 'Shaft 20mm',
        price: 1200,
        description: 'Stainless steel shaft',
        stock: 20,
        image: null
    }
];

const demoOrders = [
    {
        id: 'ORD001',
        customerId: 'customer',
        customerName: 'John Doe',
        items: [{ productId: '1', productName: 'Bearing 6205', quantity: 2, price: 500 }],
        totalAmount: 1000,
        status: 'pending',
        date: new Date().toISOString(),
        notes: ''
    }
];

const demoCustomers = [
    {
        id: 'customer',
        username: 'customer',
        email: 'customer@example.com',
        phone: '9876543210',
        createdDate: new Date().toISOString()
    }
];

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    loadDemoData();
    setupEventListeners();
    
    // Debug info for mobile access
    console.log('=== DEBUG INFO FOR MOBILE ACCESS ===');
    console.log('Window hostname:', window.location.hostname);
    console.log('Window port:', window.location.port);
    console.log('API Base URL:', API_BASE_URL);
    console.log('Image Base URL:', getImageBaseURL());
    console.log('=====================================');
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
    document.getElementById('productImageFile').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            // Check file type
            if (!file.type.startsWith('image/jpeg')) {
                alert('Please select a JPEG image file only.');
                e.target.value = '';
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(event) {
                // Store base64 image data
                document.getElementById('productImageFile').dataset.base64 = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
}

// ==================== LOGIN FUNCTIONALITY ====================
async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');

    try {
        // Try to login with backend
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (result.success) {
            currentUser = result.user.username;
            currentUserType = result.user.userType;
            currentToken = result.token;

            // Hide login page and show appropriate dashboard
            document.getElementById('loginPage').classList.remove('active');
            errorDiv.classList.remove('show');

            if (currentUserType === 'owner') {
                document.getElementById('ownerPage').classList.add('active');
                document.getElementById('ownerName').textContent = result.user.username;
                loadOwnerDashboard();
            } else {
                document.getElementById('customerPage').classList.add('active');
                document.getElementById('customerName').textContent = result.user.username;
                loadCustomerDashboard();
            }

            // Clear form
            document.getElementById('loginForm').reset();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.log('Backend login failed, trying demo mode:', error);
        
        // Fallback to demo credentials
        if (demoUsers[username] && demoUsers[username].password === password) {
            currentUser = username;
            currentUserType = demoUsers[username].type;
            currentToken = null;

            // Hide login page and show appropriate dashboard
            document.getElementById('loginPage').classList.remove('active');
            errorDiv.classList.remove('show');

            if (currentUserType === 'owner') {
                document.getElementById('ownerPage').classList.add('active');
                document.getElementById('ownerName').textContent = demoUsers[username].name;
                loadOwnerDashboard();
            } else {
                document.getElementById('customerPage').classList.add('active');
                document.getElementById('customerName').textContent = demoUsers[username].name;
                loadCustomerDashboard();
            }

            // Clear form
            document.getElementById('loginForm').reset();
            showNotification('Logged in using demo mode');
        } else {
            errorDiv.textContent = 'Invalid username or password!';
            errorDiv.classList.add('show');
        }
    }
}

function logout() {
    currentUser = null;
    currentUserType = null;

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
    // Hide all tabs
    document.querySelectorAll('#ownerPage .tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active class from all buttons
    document.querySelectorAll('#ownerPage .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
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
    const productsList = document.getElementById('productsList');
    productsList.innerHTML = '<div class="loading">Loading products...</div>';

    try {
        // Try to fetch from backend
        const response = await fetch(`${API_BASE_URL}/products`, {
            headers: {
                'Authorization': `Bearer ${currentToken || ''}`
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            allProducts = result.products;
        } else {
            throw new Error('Failed to fetch products');
        }
    } catch (error) {
        console.log('Backend fetch failed, using demo data:', error);
        // Fallback to demo data if backend is not available
        allProducts = JSON.parse(JSON.stringify(demoProducts));
    }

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

    // Handle image display - check if it's a hash (from MongoDB) or direct URL
    let imageHtml;
    if (product.image) {
        // If image looks like a hash (64-65 characters), construct the proper URL
        if (/^[a-f0-9]{64,65}$/i.test(product.image)) {
            // Trim to 64 characters in case database stored 65
            const trimmedHash = product.image.substring(0, 64);
            const imageBaseURL = getImageBaseURL();
            imageHtml = `<img src="${imageBaseURL}/images/${trimmedHash}" alt="${product.name}" onerror="this.parentNode.innerHTML='<div style=&quot;font-size: 3em;&quot;>📦</div>'">`;
        } else {
            // If it's already a URL or base64, use as-is
            imageHtml = `<img src="${product.image}" alt="${product.name}" onerror="this.parentNode.innerHTML='<div style=&quot;font-size: 3em;&quot;>📦</div>'">`;
        }
    } else {
        imageHtml = '<div style="font-size: 3em;">📦</div>';
    }

    let actionsHtml = '';
    if (userType === 'owner') {
        actionsHtml = `
            <div class="product-actions">
                <button class="btn btn-secondary btn-small" onclick="openEditProductModal('${product.id}')">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteProduct('${product.id}')">Delete</button>
            </div>
        `;
    } else {
        actionsHtml = `
            <div class="product-actions">
                <button class="btn btn-primary btn-small" onclick="openProductDetailsModal('${product.id}')">View & Order</button>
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

    const name = document.getElementById('productName').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const description = document.getElementById('productDescription').value;
    const stock = parseInt(document.getElementById('productStock').value);
    const imageFile = document.getElementById('productImageFile');

    let imageData = null;
    let imageHash = null;

    // Process image if uploaded
    if (imageFile.dataset.base64) {
        imageData = imageFile.dataset.base64;
        
        // Calculate hash of the image for MongoDB storage
        const base64Data = imageData.split(',')[1]; // Remove data:image/jpeg;base64, prefix
        const buffer = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
        imageHash = await calculateSHA256(buffer);
    }

    const productData = {
        name,
        price,
        description,
        stock,
        imageData,
        image: imageHash
    };

    try {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken || ''}`
            },
            body: JSON.stringify(productData)
        });

        const result = await response.json();
        
        if (result.success) {
            closeAddProductModal();
            await loadProducts(); // Reload products from server
            showNotification('Product added successfully!');
        } else {
            alert('Error adding product: ' + result.message);
        }
    } catch (error) {
        console.error('Error adding product:', error);
        // Fallback to demo mode
        const product = {
            id: Date.now().toString(),
            name,
            price,
            description,
            stock,
            image: imageData
        };
        allProducts.push(product);
        closeAddProductModal();
        loadProducts();
        showNotification('Product added successfully! (Demo mode)');
    }
}

// Helper function to calculate SHA256 hash
async function calculateSHA256(buffer) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function openEditProductModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    document.getElementById('editProductId').value = product.id;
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

function handleEditProduct(e) {
    e.preventDefault();

    const productId = document.getElementById('editProductId').value;
    const product = allProducts.find(p => p.id === productId);

    if (product) {
        product.name = document.getElementById('editProductName').value;
        product.price = parseFloat(document.getElementById('editProductPrice').value);
        product.description = document.getElementById('editProductDescription').value;
        product.stock = parseInt(document.getElementById('editProductStock').value);
    }

    closeEditProductModal();
    loadProducts();
    showNotification('Product updated successfully!');
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        allProducts = allProducts.filter(p => p.id !== productId);
        loadProducts();
        showNotification('Product deleted successfully!');
    }
}

// ==================== ORDERS MANAGEMENT ====================
function loadOrders() {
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
                    <button class="btn btn-success btn-small" onclick="confirmOrder('${order.id}')">Confirm Order</button>
                    <button class="btn btn-danger btn-small" onclick="cancelOrder('${order.id}')">Cancel</button>
                </div>
            `;
        } else if (order.status === 'confirmed') {
            actionsHtml = `
                <div class="order-actions">
                    <button class="btn btn-success btn-small" onclick="completeOrder('${order.id}')">Mark Complete</button>
                </div>
            `;
        }
    } else {
        actionsHtml = `
            <div class="order-actions">
                <button class="btn btn-secondary btn-small" onclick="viewOrderDetails('${order.id}')">View Details</button>
            </div>
        `;
    }

    const orderDate = new Date(order.date).toLocaleDateString();

    card.innerHTML = `
        <div class="order-header">
            <span class="order-id">Order #${order.id}</span>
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

function confirmOrder(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (order) {
        order.status = 'confirmed';
        loadOrders();
        showNotification('Order confirmed!');
    }
}

function completeOrder(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (order) {
        order.status = 'completed';
        loadOrders();
        showNotification('Order marked as completed!');
    }
}

function cancelOrder(orderId) {
    if (confirm('Are you sure you want to cancel this order?')) {
        const order = allOrders.find(o => o.id === orderId);
        if (order) {
            order.status = 'cancelled';
            loadOrders();
            showNotification('Order cancelled!');
        }
    }
}

function viewOrderDetails(orderId) {
    const order = allOrders.find(o => o.id === orderId);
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
            <p><strong>Order ID:</strong> ${order.id}</p>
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
function loadCustomers() {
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
                <button class="btn btn-danger btn-small" onclick="deleteCustomer('${customer.id}')">Delete</button>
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

function handleAddCustomer(e) {
    e.preventDefault();

    const username = document.getElementById('customerUsername').value;

    // Check if username already exists
    if (allCustomers.find(c => c.username === username)) {
        alert('Username already exists!');
        return;
    }

    const customer = {
        id: username,
        username: username,
        password: document.getElementById('customerPassword').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        createdDate: new Date().toISOString()
    };

    allCustomers.push(customer);
    demoUsers[username] = {
        password: customer.password,
        type: 'customer',
        name: username
    };

    closeAddCustomerModal();
    loadCustomers();
    showNotification(`Customer "${username}" added successfully! Password: ${customer.password}`);
}

function deleteCustomer(customerId) {
    if (confirm('Are you sure you want to delete this customer?')) {
        allCustomers = allCustomers.filter(c => c.id !== customerId);
        delete demoUsers[customerId];
        loadCustomers();
        showNotification('Customer deleted successfully!');
    }
}

// ==================== CUSTOMER DASHBOARD ====================
function loadCustomerDashboard() {
    loadCustomerProducts();
    loadCustomerOrders();
}

function switchCustomerTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('#customerPage .tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active class from all buttons
    document.querySelectorAll('#customerPage .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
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
    const partsGrid = document.getElementById('partsGrid');
    partsGrid.innerHTML = '<div class="loading">Loading parts...</div>';

    try {
        // Try to fetch from backend
        const response = await fetch(`${API_BASE_URL}/products`);
        const result = await response.json();
        
        if (result.success) {
            allProducts = result.products;
        } else {
            throw new Error('Failed to fetch products');
        }
    } catch (error) {
        console.log('Backend fetch failed, using demo data:', error);
        // Fallback to demo data if backend is not available
        allProducts = JSON.parse(JSON.stringify(demoProducts));
    }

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

function loadCustomerOrders() {
    const myOrdersList = document.getElementById('myOrdersList');
    myOrdersList.innerHTML = '';

    const customerOrders = allOrders.filter(o => o.customerId === currentUser);

    if (customerOrders.length === 0) {
        myOrdersList.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📋</div><p>No orders yet</p></div>';
        return;
    }

    customerOrders.forEach(order => {
        const orderCard = createOrderCard(order, 'customer');
        myOrdersList.appendChild(orderCard);
    });
}

function openProductDetailsModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    document.getElementById('detailsProductName').textContent = product.name;

    // Handle image display in product details modal
    let imageHtml;
    if (product.image) {
        // If image looks like a hash (64-65 characters), construct the proper URL
        if (/^[a-f0-9]{64,65}$/i.test(product.image)) {
            // Trim to 64 characters in case database stored 65
            const trimmedHash = product.image.substring(0, 64);
            const imageBaseURL = getImageBaseURL();
            imageHtml = `<img src="${imageBaseURL}/images/${trimmedHash}" alt="${product.name}" onerror="this.parentNode.innerHTML='<div style=&quot;font-size: 3em; display: flex; align-items: center; justify-content: center; height: 100%;&quot;>📦</div>'">`;
        } else {
            // If it's already a URL or base64, use as-is
            imageHtml = `<img src="${product.image}" alt="${product.name}" onerror="this.parentNode.innerHTML='<div style=&quot;font-size: 3em; display: flex; align-items: center; justify-content: center; height: 100%;&quot;>📦</div>'">`;
        }
    } else {
        imageHtml = '<div style="font-size: 3em; display: flex; align-items: center; justify-content: center; height: 100%;">📦</div>';
    }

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
            <button class="btn btn-primary" onclick="placeOrder('${product.id}')">Place Order</button>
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

function placeOrder(productId) {
    const product = allProducts.find(p => p.id === productId);
    const quantity = parseInt(document.getElementById('orderQuantity').value);

    if (quantity > product.stock) {
        alert('Not enough stock available!');
        return;
    }

    const order = {
        id: 'ORD' + Date.now().toString().slice(-6),
        customerId: currentUser,
        customerName: demoUsers[currentUser].name,
        items: [{
            productId: product.id,
            productName: product.name,
            quantity: quantity,
            price: product.price
        }],
        totalAmount: product.price * quantity,
        status: 'pending',
        date: new Date().toISOString(),
        notes: ''
    };

    allOrders.push(order);
    product.stock -= quantity;

    closeProductDetailsModal();
    loadCustomerProducts();
    loadCustomerOrders();
    showNotification('Order placed successfully! Waiting for owner confirmation.');
}

// ==================== UTILITY FUNCTIONS ====================
function loadDemoData() {
    allProducts = JSON.parse(JSON.stringify(demoProducts));
    allOrders = JSON.parse(JSON.stringify(demoOrders));
    allCustomers = JSON.parse(JSON.stringify(demoCustomers));
}

function showNotification(message) {
    // Create a simple notification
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
