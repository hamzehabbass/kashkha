# Email Setup Guide for KASHKHA Checkout

## Overview
The checkout system uses EmailJS to send order notifications to the admin email address configured in the store settings.

## Setup Instructions

### Step 1: Create an EmailJS Account

1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Click "Sign Up" and create a free account
3. Verify your email address

### Step 2: Add an Email Service

1. Once logged in, go to the "Email Services" page
2. Click "Add New Service"
3. Choose your email provider (Gmail, Outlook, etc.)
4. Follow the instructions to connect your email account
5. Note down your **Service ID** (e.g., `service_abc123`)

### Step 3: Create an Email Template

1. Go to the "Email Templates" page
2. Click "Create New Template"
3. Use the following template structure:

**Template Name:** `order_notification`

**Subject:** `New Order from {{from_name}}`

**Content:**
```
New Order Received!

Customer Information:
--------------------
Name: {{from_name}}
Email: {{from_email}}
Phone: {{phone}}
Delivery Address: {{address}}

Order Details:
-------------
{{order_items}}

Total: {{total}}
Order Date: {{order_date}}
Store: {{store}}

Additional Notes:
{{notes}}

---
This order was placed through the KASHKHA website.
```

4. Save the template and note down your **Template ID** (e.g., `template_xyz789`)

### Step 4: Get Your Public Key

1. Go to "Account" → "General"
2. Find your **Public Key** (e.g., `vBcD1eFgH2iJkL3mN`)
3. Copy this key

### Step 5: Configure the Website

1. Open `js/main.js`
2. Find the `submitOrder` function (around line 1200)
3. Replace the placeholder values:

```javascript
// Replace this line:
emailjs.init('YOUR_PUBLIC_KEY');
// With your actual public key:
emailjs.init('vBcD1eFgH2iJkL3mN');

// Replace these lines:
await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams);
// With your actual IDs:
await emailjs.send('service_abc123', 'template_xyz789', templateParams);
```

### Step 6: Set Admin Email in Store Settings

1. Log in to the admin panel (`/admin`)
2. Go to "Settings"
3. Enter your store email address in the "Store Email" field
4. Save settings

## Testing the Email System

1. Add products to the cart
2. Click "Checkout"
3. Fill in the customer information form
4. Submit the order
5. Check your configured admin email inbox for the order notification

## Email Parameters Explained

The system sends the following information to the admin:

- **from_name**: Customer's full name
- **from_email**: Customer's email address
- **phone**: Customer's phone number
- **address**: Delivery address
- **order_items**: List of all items with sizes, colors, quantities, and prices
- **total**: Total order amount
- **order_date**: Date and time the order was placed
- **store**: Which store the order was placed in (Lebanon/Ghana)
- **notes**: Any additional notes from the customer

## Troubleshooting

### Email Not Sending

1. **Check browser console** for error messages
2. **Verify EmailJS credentials** are correct in `main.js`
3. **Check EmailJS dashboard** for usage limits (free tier: 200 emails/month)
4. **Ensure admin email** is set in store settings

### Wrong Admin Email

- Go to Admin → Settings → Store Email and update the email address

### Email Goes to Spam

- Add your EmailJS sending email to your contacts
- Create a filter to mark emails from EmailJS as "Not Spam"
- Consider upgrading to EmailJS paid plan for better deliverability

## Free Tier Limits

EmailJS free tier includes:
- 200 emails per month
- 2 email templates
- 1 email service
- Community support

If you need more, consider upgrading to a paid plan at [EmailJS Pricing](https://www.emailjs.com/pricing/).

## Alternative: Firebase Functions (Advanced)

For production use, consider implementing server-side email using Firebase Functions with SendGrid or Nodemailer. This provides:
- Better security (API keys not exposed)
- Higher reliability
- More customization options
- Better delivery rates

See Firebase Functions documentation for more details.

## Support

- EmailJS Documentation: https://www.emailjs.com/docs/
- EmailJS Support: support@emailjs.com
- KASHKHA Support: Contact your developer

---

**Note:** Make sure to keep your EmailJS keys secure and don't commit them to public repositories. Consider using environment variables for production deployments.
