# KASHKHA - Premium Hijabs, Abayas & Accessories

A fully responsive, modern e-commerce website for KASHKHA, specializing in premium hijabs, abayas, and modest fashion accessories.

## Features

### Customer-Facing Website
- **Home Page**: Hero section, featured products, category navigation, newsletter signup
- **Products Page**: Advanced filtering (category, price, size, color), sorting, product catalog
- **About Page**: Store story, mission statement
- **Contact Page**: Contact form, FAQ section, contact information
- **Shopping Cart**: Add to cart, view cart, manage items
- **Responsive Design**: Mobile-first approach, works on all devices
- **Local Data**: Products loaded from local JSON files

### Admin Dashboard
- **Dashboard Overview**: Stats cards (products, orders, ads), recent activities
- **Product Management**: Add, edit, delete products with full details
- **Ads & Banners Control**: Manage promotional ads across the website
- **Orders Management**: View and manage customer orders
- **Settings**: Configure store information

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Storage**: Client-side localStorage + local JSON files
- **Icons**: Font Awesome
- **Typography**: Google Fonts
- **Server**: HTTP Server for local development

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kashkha-website
   ```

2. **Install dependencies** (if needed)
   ```bash
   npm install
   ```

3. **Run locally**
   ```bash
   npm start
   ```
   Open http://localhost:8000

## Product Categories

### Hijabs
- Chiffon Hijabs
- Modal Hijabs
- Pleated Chiffon
- Double Chiffon
- Satin Crepe
- Pashmina
- Easy Breezy

### Abayas
- Classic Abayas
- Embroidered Abayas
- Open Front Abayas
- Casual Abayas
- Formal Abayas

### Under Hijabs
- Hat Under Hijabs
- Mesh Under Hijabs
- Easy Under Hijabs
- Criss-Cross Mesh
- Ninja Under Hijabs

### Accessories
- Hijab Magnets (2-pack & 4-pack)

## File Structure

```
kashkha-website/
├── index.html              # Home page
├── products.html           # Products catalog
├── about.html              # About us page
├── contact.html            # Contact page
├── admin/
│   └── index.html         # Admin dashboard
├── css/
│   ├── style.css          # Main styles
│   ├── responsive.css     # Responsive design
│   └── admin.css          # Admin dashboard styles
├── js/
│   ├── main.js            # Main JavaScript
│   ├── shop.js            # Products page logic
│   ├── contact.js         # Contact page logic
│   └── admin.js           # Admin dashboard logic
├── data/                  # Data storage (localStorage)
├── assets/                # Images and media
├── public/                # Public assets
├── package.json           # Project metadata
└── README.md             # Documentation
```

## Usage

### Customer Website

1. **Browse Products**
   - Visit the home page to see featured products
   - Navigate to the Products page to browse the full catalog
   - Use filters to narrow down by category, price, size, and color
   - Sort products by price or popularity

2. **Shopping Cart**
   - Click "View Details" on any product
   - Select size and color
   - Click "Add to Cart"
   - View cart by clicking the cart icon in navigation

3. **Contact**
   - Fill out the contact form on the Contact page
   - Subscribe to the newsletter on the home page

### Admin Dashboard

1. **Access Admin Panel**
   - Navigate to `/admin/index.html`
   - Dashboard will load with overview stats

2. **Manage Products**
   - Click "Products" in the sidebar
   - Click "Add New Product" to create a product
   - Edit or delete existing products
   - Products automatically sync with the customer website

3. **Manage Ads**
   - Click "Ads & Banners" in sidebar
   - Create ads for different pages (Home, Products, About, Contact)
   - Set ad status (Active/Inactive)
   - Configure ad expiry dates

4. **View Orders**
   - Click "Orders" to see all orders
   - Filter by order status

5. **Configure Settings**
   - Update store information
   - Modify contact details

## Data Persistence

The website uses **localStorage** to store:
- Shopping cart items
- Product catalog (can be edited from admin)
- Ads and banners configuration
- Store settings

To reset data, clear your browser's localStorage for this domain.

## Customization

### Adding Real Products

1. Go to Admin Dashboard (`/admin/index.html`)
2. Click "Products" → "Add New Product"
3. Fill in product details
4. Add product image URL
5. Save

### Changing Colors/Theme

Edit `css/style.css` and modify the CSS variables:

```css
:root {
    --primary-color: #000;
    --secondary-color: #f5f5f5;
    --accent-color: #d4af37;
    /* ... */
}
```

### Adding Real Images

Replace placeholder images in the admin when adding products. You can:
- Use external URLs
- Upload images to the `assets/` folder and reference them

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Future Enhancements

- Backend integration (Node.js/Express)
- Database (MongoDB/PostgreSQL)
- Payment gateway integration
- User authentication
- Order tracking system
- Email notifications
- Product reviews
- Wishlist functionality

## Contact

**KASHKHA**
- Location: Accra, Ghana
- Email: info@kashkha.com
- Phone: +233 XXX XXX XXXX

## License

This project is licensed under the MIT License.

## Notes

- This is a frontend-only implementation using localStorage for data persistence
- For production use, integrate with a backend API and database
- Replace placeholder images with actual product images
- Update contact information in the footer and contact page
- Add proper payment processing for checkout functionality

---

**Built with care for modern fashion retail in Accra, Ghana 🇬🇭**
