# Admin Panel - Product Management Guide

## 🎯 Product Visibility Management

### Where Products Display on Homepage

Each product can be configured to appear in specific sections of the homepage:

#### **1. Featured Section**
- **Option**: Set visibility to "Featured"
- **Shows**: First 4 featured products (with fallback to all products)
- **Use for**: Highlight premium or new products

#### **2. New In Section**
- **Option**: Set visibility to "New"
- **Shows**: Latest/newly added products
- **Use for**: Showcase new arrivals

#### **3. Weekend Sale Section**
- **Option**: Set visibility to "Sale"
- **Shows**: Products with sale prices in current store
- **Additional**: Auto-includes if product has sale price set
- **Use for**: Promote discounted items

#### **4. Latest Arrivals Section**
- **Shows**: All 12 recently added products (auto-shows in this section)
- **Note**: Always displays all admin products

#### **5. Shop Page**
- **URL Filter**: `products.html?filter=sale` or `products.html?filter=new`
- **Shows**: Only products matching that filter
- **Respects**: Visibility settings

---

## ➕ How to Add and Configure a Product

### Step 1: Open Add Product Modal
1. Go to **Admin Panel** → **Product Management**
2. Click **"Add New Product"** button

### Step 2: Fill Basic Information (Basic Info Tab)
- Product name
- Category (Hijabs, Abayas, Accessories, etc.)
- Description

### Step 3: Set Store Pricing (Pricing Tab)
- Toggle store availability (Lebanon/Ghana)
- Set price per store
- Optional: Set sale price per store
- Keep sale prices lower than regular prices to trigger sale badge

### Step 4: Add Product Images (Media Tab)
- Upload images for each color variant
- Each color can have multiple images
- First color image is used on homepage cards

### Step 5: Configure Visibility (Status Tab)
Choose from these options:

| Option | Effect |
|--------|--------|
| **Don't Show** | Hidden from homepage (products page only) |
| **Featured Section** | Shows in homepage featured section |
| **New In Section** | Shows in new arrivals section |
| **Sale Section** | Shows in weekend sale section |
| **Latest Arrivals** | Shows in latest arrivals (auto-included anyway) |
| **All Sections** | Shows in Featured, New In, and Sale sections |

**Also Check Boxes For:**
- ✅ **Featured Product** - Adds "Featured" badge on product card
- ✅ **New Arrival** - Adds "New" badge on product card

### Step 6: Save
Click **"Save Product"** button

---

## 📊 Products Table View

The products table shows:
| Column | What It Shows |
|--------|---------------|
| ID | Product ID number |
| Product Name | Name you entered |
| Category | Product category |
| Price | Lebanon store price (USD) |
| Stock | Current stock quantity |
| Status | In Stock / Out of Stock |
| **Visibility** | Where product appears (Hidden/Featured/New In/Sale/All) |
| Actions | Edit or Delete buttons |

---

## 🔍 Product Filters on Shop Page

### Using URL Parameters

**For New Products Only:**
```
products.html?filter=new
```

**For Sale Products Only:**
```
products.html?filter=sale
```

**For All Products:**
```
products.html
```

---

## 💡 Best Practices

### For Homepage Sections
1. **Featured Section**: Set 3-4 premium products to "Featured"
2. **New In Section**: Regularly update "New" visibility as you add products
3. **Sale Section**: Update sales by setting sale prices, system will auto-detect
4. **Latest Arrivals**: Shows automatically (no setup needed)

### For Product Discoverability
- Use category filters on shop page to organize by type
- Use size/color filters to help customers find variations
- Always set stock levels accurately (shows availability)

### For Store-Specific Settings
- Set different prices for Lebanon and Ghana
- Products can have different sale prices per store
- Customers see correct currency based on their selection

---

## 🚀 Quick Setup Example

**Example: Add a Premium Hijab to Featured**

1. Click "Add Product"
2. Basic Info Tab:
   - Name: "Premium Silk Hijab"
   - Category: "Hijabs"
   - Description: "100% pure silk..."
3. Pricing Tab:
   - Lebanon: $25 USD
   - Ghana: 500 GHS
4. Media Tab:
   - Upload 3-4 hijab images in different colors
5. Status Tab:
   - Visibility: **"Featured Section"**
   - ✅ Check "Featured Product"
6. Save
7. **Result**: Product appears with "Featured" badge on homepage!

---

## ❓ Troubleshooting

**Products not showing on homepage?**
- Check if visibility is set to "Don't Show" - change it to show section
- Products need to be saved first (check Products table)
- Refresh browser page

**Sale badge not showing?**
- Set a "Sale Price" in Pricing tab
- Sale price must be lower than regular price
- Check store toggle is enabled

**Wrong currency showing?**
- Visit homepage and select correct store (Lebanon/Ghana)
- Page automatically updates with correct prices

---

## 📝 Notes

- All prices are in USD for Lebanon and GHS for Ghana
- Products automatically update when store selector changes
- Visibility settings persist in localStorage
- You can edit products anytime by clicking "Edit" in the table
