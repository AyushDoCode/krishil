# Mechanical Parts Ordering System - Setup Guide

## Overview
This is a complete web application for mechanical parts ordering with two user types:
- **Owner**: Can manage parts, customers, and view all orders
- **Customer**: Can browse parts, place orders, and view their order history

## Technology Stack
- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Google Apps Script
- **Database**: Google Sheets (Free hosting and storage)

## Setup Instructions

### Step 1: Create Google Sheets
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new blank spreadsheet
3. Name it "Mechanical Parts Ordering System"
4. Copy the Sheet ID from the URL (the long string after `/d/` and before `/edit`)

### Step 2: Set up Google Apps Script
1. Go to [Google Apps Script](https://script.google.com)
2. Create a new project
3. Name it "Mechanical Parts Ordering Backend"
4. Replace the default code with the code from `google-apps-script.js`
5. Update the `SHEET_ID` variable with your actual Google Sheet ID
6. Save the project

### Step 3: Deploy Google Apps Script
1. Click on "Deploy" → "New deployment"
2. Click on the gear icon ⚙️ and select "Web app"
3. Set the following:
   - **Description**: Mechanical Parts Ordering API
   - **Execute as**: Me (your email)
   - **Who has access**: Anyone
4. Click "Deploy"
5. Copy the Web app URL (you'll need this for the frontend)

### Step 4: Initialize the Database
1. In the Apps Script editor, run the `initializeSpreadsheet()` function
2. Grant necessary permissions when prompted
3. This will create the required sheets and sample data

### Step 5: Update Frontend Configuration
1. Open `app.js`
2. Replace `YOUR_GOOGLE_APPS_SCRIPT_URL_HERE` with your actual Apps Script Web app URL
3. Save the file

### Step 6: Test the Application
1. Open `index.html` in your web browser
2. Use the following demo credentials:
   - **Owner**: Username: `owner`, Password: `owner123`
   - **Customer**: Username: `customer`, Password: `customer123`

## Features

### Owner Features
- ✅ Add/edit/delete mechanical parts
- ✅ Manage customer accounts
- ✅ View all orders
- ✅ Confirm/cancel orders
- ✅ Set part prices and stock levels

### Customer Features
- ✅ Browse available parts
- ✅ Search and filter parts
- ✅ Add parts to cart
- ✅ Place orders
- ✅ View order history
- ✅ Real-time order status updates

## File Structure
```
mechanical-parts-ordering/
├── index.html              # Main HTML file
├── styles.css              # CSS styles
├── app.js                  # Frontend JavaScript
├── google-apps-script.js   # Backend code
├── README.md               # This file
└── setup-guide.md          # Detailed setup instructions
```

## Google Sheets Structure

### Users Sheet
- Username
- Password
- Name
- Email
- Phone
- Type (owner/customer)

### Parts Sheet
- ID
- Name
- PartNumber
- Category
- Description
- Price
- Stock
- ImageURL

### Orders Sheet
- ID
- CustomerName
- Items (JSON string)
- Total
- Status (pending/confirmed/cancelled)
- Date
- Username

## Security Considerations

1. **Password Storage**: Currently stores passwords in plain text (for demo purposes)
   - For production, implement proper password hashing
2. **Access Control**: Google Apps Script runs with your permissions
   - Consider implementing proper authentication
3. **Data Validation**: Add server-side validation for all inputs

## Customization Options

### Adding New Part Categories
1. Update the category filter in the frontend
2. Add validation in Google Apps Script

### Changing Currency
1. Update all ₹ symbols in HTML and JavaScript
2. Update price formatting functions

### Adding Payment Integration
1. Integrate with payment gateways (Razorpay, Paytm, etc.)
2. Add payment status tracking

## Troubleshooting

### Common Issues

1. **"Script URL not found"**
   - Make sure you deployed the Apps Script as a web app
   - Check that the URL is copied correctly

2. **"Permission denied" errors**
   - Ensure the Apps Script has access to your Google Sheet
   - Check sharing permissions on the Google Sheet

3. **Data not loading**
   - Check browser console for JavaScript errors
   - Verify the Apps Script deployment is working

### Getting Help
- Check browser developer tools (F12) for error messages
- Verify Google Apps Script execution logs
- Ensure all required sheets exist in your Google Sheet

## Deployment Options

### Free Hosting Options
1. **GitHub Pages**: Push to GitHub repository and enable Pages
2. **Netlify**: Drag and drop your files
3. **Vercel**: Connect your GitHub repository

### Custom Domain
1. Purchase a domain from any registrar
2. Point it to your hosting service
3. Configure SSL certificate (usually free with hosting services)

## Next Steps

1. Add real product images
2. Implement email notifications
3. Add inventory alerts
4. Create reports and analytics
5. Add mobile app (using React Native or Flutter)

## Support
For issues or questions:
1. Check the troubleshooting section
2. Review Google Apps Script documentation
3. Check browser console for errors

---

**Note**: This is a complete working system. Start with the demo data, then customize it according to your specific business needs.