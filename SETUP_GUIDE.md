# MechParts - Mechanical Parts Ordering System
## Complete Setup Guide

---

## 📋 Project Overview

MechParts is a web-based mechanical parts ordering platform similar to Zomato but for industrial parts. It features:

- **Two User Types**: Owner (Admin) and Customer
- **Owner Features**: Add/Edit/Delete products, manage customers, view and confirm orders
- **Customer Features**: Browse parts, place orders, track order status
- **Authentication**: Simple login system with role-based access
- **Data Storage**: Google Sheets (via Google Apps Script)

---

## 🚀 Quick Start (Demo Mode)

The application comes with demo data pre-loaded. You can test it immediately:

### Demo Credentials:
- **Owner Login**: 
  - Username: `owner`
  - Password: `owner123`

- **Customer Login**:
  - Username: `customer`
  - Password: `customer123`

### To Run:
1. Open `index.html` in your web browser
2. Login with demo credentials
3. Explore the features

---

## 🔧 Setup with Google Apps Script + Google Sheets

### Step 1: Create Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet named "MechParts Database"
3. Create the following sheets (tabs):

#### Sheet 1: "Users"
| Column | Type |
|--------|------|
| A: username | Text |
| B: password | Text |
| C: userType | Text (owner/customer) |
| D: email | Text |
| E: phone | Text |
| F: createdDate | Date |

#### Sheet 2: "Products"
| Column | Type |
|--------|------|
| A: productId | Text |
| B: name | Text |
| C: price | Number |
| D: description | Text |
| E: stock | Number |
| F: imageUrl | Text |
| G: createdDate | Date |

#### Sheet 3: "Orders"
| Column | Type |
|--------|------|
| A: orderId | Text |
| B: customerId | Text |
| C: customerName | Text |
| D: items | Text (JSON) |
| E: totalAmount | Number |
| F: status | Text (pending/confirmed/completed/cancelled) |
| G: date | Date |
| H: notes | Text |

#### Sheet 4: "Images"
| Column | Type |
|--------|------|
| A: imageId | Text |
| B: productId | Text |
| C: imageData | Text (Base64) |

---

### Step 2: Create Google Apps Script

1. In your Google Sheet, go to **Tools** → **Script Editor**
2. Replace the default code with the content from `google_apps_script.gs` (provided below)
3. Save the script with name "MechParts Backend"

---

### Step 3: Deploy as Web App

1. In Script Editor, click **Deploy** → **New Deployment**
2. Select type: **Web app**
3. Execute as: Your Google Account
4. Who has access: **Anyone**
5. Click **Deploy**
6. Copy the deployment URL
7. Update the `SCRIPT_URL` in `script.js` with this URL

---

### Step 4: Update Frontend

In `script.js`, find this line:
```javascript
const SCRIPT_URL = 'https://script.google.com/macros/d/YOUR_SCRIPT_ID/usercontent';
```

Replace with your actual deployment URL from Step 3.

---

## 📁 File Structure

```
krishil/
├── index.html              # Main HTML file
├── styles.css              # CSS styling
├── script.js               # Frontend JavaScript
├── google_apps_script.gs   # Google Apps Script backend
├── SETUP_GUIDE.md          # This file
└── README.md               # Project documentation
```

---

## 🎯 Features Breakdown

### Owner Dashboard

#### 1. Products Tab
- ✅ Add new products with name, price, description, image, stock
- ✅ Edit existing products
- ✅ Delete products
- ✅ View all products in grid layout

#### 2. Orders Tab
- ✅ View all customer orders
- ✅ See order status (Pending, Confirmed, Completed, Cancelled)
- ✅ Confirm pending orders
- ✅ Mark orders as completed
- ✅ Cancel orders

#### 3. Customers Tab
- ✅ View all registered customers
- ✅ Add new customers (create login credentials)
- ✅ Delete customers
- ✅ View customer details (email, phone, created date)

### Customer Dashboard

#### 1. Browse Parts Tab
- ✅ View all available products
- ✅ See product details (name, price, description, stock)
- ✅ Click on product to view full details
- ✅ Select quantity and place order

#### 2. My Orders Tab
- ✅ View all personal orders
- ✅ See order status
- ✅ View order details
- ✅ Track order progress

---

## 🔐 Authentication Flow

```
User enters credentials
        ↓
Check against Users sheet
        ↓
If Owner → Show Owner Dashboard
If Customer → Show Customer Dashboard
If Invalid → Show error message
```

---

## 💾 Data Flow

### Adding a Product (Owner)
```
Owner fills form → JavaScript validates → Data sent to Google Apps Script
→ Google Apps Script writes to Products sheet → Frontend updates
```

### Placing an Order (Customer)
```
Customer selects product & quantity → JavaScript creates order object
→ Sent to Google Apps Script → Written to Orders sheet
→ Owner sees new order in Orders tab
```

### Confirming Order (Owner)
```
Owner clicks "Confirm Order" → Status updated in Orders sheet
→ Customer sees status change in "My Orders" tab
```

---

## 🖼️ Image Handling

### Option 1: Base64 Encoding (Current)
- Images are converted to Base64 and stored in the sheet
- Pros: No external storage needed
- Cons: Sheet size increases, slower loading

### Option 2: Google Drive (Recommended for Production)
- Store images in Google Drive
- Store image URLs in the sheet
- Pros: Better performance, smaller sheet size
- Cons: Requires Drive API setup

---

## 🌐 Hosting Options

### Option 1: GitHub Pages (Free)
1. Create GitHub repository
2. Push files to repository
3. Enable GitHub Pages in settings
4. Access via `https://yourusername.github.io/krishil`

### Option 2: Netlify (Free)
1. Go to [Netlify](https://netlify.com)
2. Drag and drop your project folder
3. Get instant hosting URL

### Option 3: Vercel (Free)
1. Go to [Vercel](https://vercel.com)
2. Import your GitHub repository
3. Auto-deployed with every push

### Option 4: Local Server
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx http-server
```

---

## 🔄 Workflow Example

### Scenario: Customer Orders a Bearing

1. **Customer Login**
   - Username: `customer`
   - Password: `customer123`

2. **Browse Products**
   - Customer sees "Bearing 6205" for ₹500
   - Clicks "View & Order"

3. **Place Order**
   - Selects quantity: 2
   - Clicks "Place Order"
   - Order created with status "pending"

4. **Owner Notification**
   - Owner logs in
   - Goes to "Orders" tab
   - Sees new order from customer

5. **Owner Confirms**
   - Clicks "Confirm Order"
   - Order status changes to "confirmed"

6. **Customer Sees Update**
   - Customer goes to "My Orders"
   - Sees order status is now "confirmed"

---

## 🛠️ Troubleshooting

### Issue: Login not working
- **Solution**: Check if credentials match exactly (case-sensitive)
- Demo: owner/owner123 or customer/customer123

### Issue: Products not saving
- **Solution**: Check if Google Apps Script is deployed correctly
- Verify SCRIPT_URL in script.js is correct

### Issue: Images not displaying
- **Solution**: Ensure image file is selected and converted to Base64
- Check browser console for errors

### Issue: Orders not appearing for owner
- **Solution**: Refresh the page or switch tabs
- Check if order was created successfully

---

## 📱 Responsive Design

The application is fully responsive and works on:
- ✅ Desktop (1920px and above)
- ✅ Tablet (768px - 1024px)
- ✅ Mobile (320px - 767px)

---

## 🔒 Security Notes

### Current Implementation (Demo)
- Passwords stored in plain text (for demo only)
- No encryption

### Production Recommendations
- Hash passwords using bcrypt
- Use HTTPS only
- Implement JWT tokens
- Add rate limiting
- Validate all inputs server-side
- Use environment variables for sensitive data

---

## 📊 Database Schema

### Users Table
```
{
  username: string (unique),
  password: string (hashed in production),
  userType: "owner" | "customer",
  email: string,
  phone: string,
  createdDate: timestamp
}
```

### Products Table
```
{
  productId: string (unique),
  name: string,
  price: number,
  description: string,
  stock: number,
  imageUrl: string (or base64),
  createdDate: timestamp
}
```

### Orders Table
```
{
  orderId: string (unique),
  customerId: string (foreign key),
  customerName: string,
  items: array [
    {
      productId: string,
      productName: string,
      quantity: number,
      price: number
    }
  ],
  totalAmount: number,
  status: "pending" | "confirmed" | "completed" | "cancelled",
  date: timestamp,
  notes: string
}
```

---

## 🚀 Future Enhancements

- [ ] Payment gateway integration (Razorpay, PayPal)
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Advanced search and filters
- [ ] Product categories
- [ ] Customer reviews and ratings
- [ ] Inventory management
- [ ] Sales analytics dashboard
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Mobile app (React Native)

---

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review the code comments
3. Check browser console for errors (F12)
4. Verify Google Apps Script deployment

---

## 📄 License

This project is open source and available for personal and commercial use.

---

## 👨‍💻 Developer Notes

### Key Technologies
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Google Apps Script
- **Database**: Google Sheets
- **Storage**: Google Drive (optional)

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Performance Tips
- Minimize API calls to Google Apps Script
- Cache data locally when possible
- Use pagination for large datasets
- Optimize images before uploading

---

**Last Updated**: 2024
**Version**: 1.0.0
