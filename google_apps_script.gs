// MechParts - Google Apps Script Backend
// This script handles all backend operations for the MechParts application

// ==================== CONFIGURATION ====================
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID'; // Replace with your Google Sheet ID
const SHEET_NAMES = {
  USERS: 'Users',
  PRODUCTS: 'Products',
  ORDERS: 'Orders',
  IMAGES: 'Images'
};

// ==================== MAIN HANDLER ====================
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    let response = {};

    // Route to appropriate handler
    switch(action) {
      // User Management
      case 'login':
        response = handleLogin(data);
        break;
      case 'addUser':
        response = handleAddUser(data);
        break;
      case 'getUsers':
        response = handleGetUsers();
        break;
      case 'deleteUser':
        response = handleDeleteUser(data);
        break;

      // Product Management
      case 'addProduct':
        response = handleAddProduct(data);
        break;
      case 'getProducts':
        response = handleGetProducts();
        break;
      case 'updateProduct':
        response = handleUpdateProduct(data);
        break;
      case 'deleteProduct':
        response = handleDeleteProduct(data);
        break;

      // Order Management
      case 'addOrder':
        response = handleAddOrder(data);
        break;
      case 'getOrders':
        response = handleGetOrders();
        break;
      case 'getCustomerOrders':
        response = handleGetCustomerOrders(data);
        break;
      case 'updateOrderStatus':
        response = handleUpdateOrderStatus(data);
        break;

      // Image Management
      case 'uploadImage':
        response = handleUploadImage(data);
        break;

      default:
        response = { success: false, message: 'Unknown action' };
    }

    return ContentService.createTextOutput(JSON.stringify(response))
      .setMimeType(ContentService.MimeType.JSON);

  } catch(error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==================== USER MANAGEMENT ====================

function handleLogin(data) {
  const { username, password } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.USERS);
  const values = sheet.getDataRange().getValues();

  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === username && values[i][1] === password) {
      return {
        success: true,
        user: {
          username: values[i][0],
          userType: values[i][2],
          email: values[i][3],
          phone: values[i][4]
        }
      };
    }
  }

  return { success: false, message: 'Invalid credentials' };
}

function handleAddUser(data) {
  const { username, password, userType, email, phone } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.USERS);

  // Check if user already exists
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === username) {
      return { success: false, message: 'Username already exists' };
    }
  }

  // Add new user
  sheet.appendRow([
    username,
    password,
    userType,
    email,
    phone,
    new Date()
  ]);

  return { success: true, message: 'User added successfully' };
}

function handleGetUsers() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.USERS);
  const values = sheet.getDataRange().getValues();
  const users = [];

  for (let i = 1; i < values.length; i++) {
    users.push({
      username: values[i][0],
      userType: values[i][2],
      email: values[i][3],
      phone: values[i][4],
      createdDate: values[i][5]
    });
  }

  return { success: true, users: users };
}

function handleDeleteUser(data) {
  const { username } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.USERS);
  const values = sheet.getDataRange().getValues();

  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === username) {
      sheet.deleteRow(i + 1);
      return { success: true, message: 'User deleted successfully' };
    }
  }

  return { success: false, message: 'User not found' };
}

// ==================== PRODUCT MANAGEMENT ====================

function handleAddProduct(data) {
  const { productId, name, price, description, stock, imageUrl } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.PRODUCTS);

  sheet.appendRow([
    productId,
    name,
    price,
    description,
    stock,
    imageUrl || '',
    new Date()
  ]);

  return { success: true, message: 'Product added successfully' };
}

function handleGetProducts() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.PRODUCTS);
  const values = sheet.getDataRange().getValues();
  const products = [];

  for (let i = 1; i < values.length; i++) {
    products.push({
      id: values[i][0],
      name: values[i][1],
      price: values[i][2],
      description: values[i][3],
      stock: values[i][4],
      image: values[i][5],
      createdDate: values[i][6]
    });
  }

  return { success: true, products: products };
}

function handleUpdateProduct(data) {
  const { productId, name, price, description, stock } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.PRODUCTS);
  const values = sheet.getDataRange().getValues();

  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === productId) {
      sheet.getRange(i + 1, 2).setValue(name);
      sheet.getRange(i + 1, 3).setValue(price);
      sheet.getRange(i + 1, 4).setValue(description);
      sheet.getRange(i + 1, 5).setValue(stock);
      return { success: true, message: 'Product updated successfully' };
    }
  }

  return { success: false, message: 'Product not found' };
}

function handleDeleteProduct(data) {
  const { productId } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.PRODUCTS);
  const values = sheet.getDataRange().getValues();

  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === productId) {
      sheet.deleteRow(i + 1);
      return { success: true, message: 'Product deleted successfully' };
    }
  }

  return { success: false, message: 'Product not found' };
}

// ==================== ORDER MANAGEMENT ====================

function handleAddOrder(data) {
  const { orderId, customerId, customerName, items, totalAmount, status } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.ORDERS);

  sheet.appendRow([
    orderId,
    customerId,
    customerName,
    JSON.stringify(items),
    totalAmount,
    status,
    new Date(),
    ''
  ]);

  return { success: true, message: 'Order created successfully' };
}

function handleGetOrders() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.ORDERS);
  const values = sheet.getDataRange().getValues();
  const orders = [];

  for (let i = 1; i < values.length; i++) {
    orders.push({
      id: values[i][0],
      customerId: values[i][1],
      customerName: values[i][2],
      items: JSON.parse(values[i][3]),
      totalAmount: values[i][4],
      status: values[i][5],
      date: values[i][6],
      notes: values[i][7]
    });
  }

  return { success: true, orders: orders };
}

function handleGetCustomerOrders(data) {
  const { customerId } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.ORDERS);
  const values = sheet.getDataRange().getValues();
  const orders = [];

  for (let i = 1; i < values.length; i++) {
    if (values[i][1] === customerId) {
      orders.push({
        id: values[i][0],
        customerId: values[i][1],
        customerName: values[i][2],
        items: JSON.parse(values[i][3]),
        totalAmount: values[i][4],
        status: values[i][5],
        date: values[i][6],
        notes: values[i][7]
      });
    }
  }

  return { success: true, orders: orders };
}

function handleUpdateOrderStatus(data) {
  const { orderId, status } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.ORDERS);
  const values = sheet.getDataRange().getValues();

  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === orderId) {
      sheet.getRange(i + 1, 6).setValue(status);
      return { success: true, message: 'Order status updated successfully' };
    }
  }

  return { success: false, message: 'Order not found' };
}

// ==================== IMAGE MANAGEMENT ====================

function handleUploadImage(data) {
  const { imageId, productId, imageData } = data;
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAMES.IMAGES);

  sheet.appendRow([
    imageId,
    productId,
    imageData
  ]);

  return { success: true, message: 'Image uploaded successfully' };
}

// ==================== UTILITY FUNCTIONS ====================

function initializeSheets() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  // Create Users sheet if not exists
  if (!ss.getSheetByName(SHEET_NAMES.USERS)) {
    const usersSheet = ss.insertSheet(SHEET_NAMES.USERS);
    usersSheet.appendRow(['username', 'password', 'userType', 'email', 'phone', 'createdDate']);
  }

  // Create Products sheet if not exists
  if (!ss.getSheetByName(SHEET_NAMES.PRODUCTS)) {
    const productsSheet = ss.insertSheet(SHEET_NAMES.PRODUCTS);
    productsSheet.appendRow(['productId', 'name', 'price', 'description', 'stock', 'imageUrl', 'createdDate']);
  }

  // Create Orders sheet if not exists
  if (!ss.getSheetByName(SHEET_NAMES.ORDERS)) {
    const ordersSheet = ss.insertSheet(SHEET_NAMES.ORDERS);
    ordersSheet.appendRow(['orderId', 'customerId', 'customerName', 'items', 'totalAmount', 'status', 'date', 'notes']);
  }

  // Create Images sheet if not exists
  if (!ss.getSheetByName(SHEET_NAMES.IMAGES)) {
    const imagesSheet = ss.insertSheet(SHEET_NAMES.IMAGES);
    imagesSheet.appendRow(['imageId', 'productId', 'imageData']);
  }
}

// Run this once to initialize sheets
function setup() {
  initializeSheets();
  Logger.log('Sheets initialized successfully');
}
