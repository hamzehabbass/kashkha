# Ad Swiper Guide - KASHKHA

## Overview
The secondary ad banner on the homepage now features a responsive swiper/carousel that displays promotional content managed from the Admin Panel.

## How to Add Ads from Admin Panel

### Step 1: Access Admin Panel
1. Go to `http://localhost:8000/admin/index.html`
2. Click on "Ads & Banners" in the sidebar

### Step 2: Create New Ad
1. Click the "+ Add New Ad" button
2. Fill in the form:
   - **Title**: Ad title (for reference)
   - **Content**: HTML content for the ad
   - **Location**: Select "home" for homepage swiper
   - **Status**: Set to "active"
   - **Start Date**: When the ad should start showing
   - **End Date**: When the ad should stop showing
   - **Link** (optional): URL to redirect when "Shop Now" button is clicked

### Step 3: Content Examples

#### Simple Text Ad
```html
<h3>Winter Sale 🎉</h3>
<p>Get 50% off on all winter clothing. Limited time offer!</p>
```

#### Ad with Styling
```html
<h3 style="color: #8b6f47;">New Arrivals</h3>
<p style="font-size: 1.3rem;">Check out our latest collection of premium fashion items.</p>
```

#### Ad with Icon
```html
<h3><i class="fas fa-gift"></i> Special Offer</h3>
<p>Buy 2 Get 1 Free on selected items this weekend only!</p>
```

## Features

### Automatic Carousel
- Ads rotate automatically every 5 seconds
- Smooth transitions with ease-in-out animation
- Pauses on hover for better user experience

### Navigation Controls
- **Arrows**: Click left/right arrows to manually navigate
- **Dots**: Click pagination dots at the bottom to jump to specific slide
- **Touch/Swipe**: Swipe left or right on mobile devices

### Responsive Design
- Desktop: Full-size with large text (2.5rem headings)
- Tablet: Medium size (1.8rem headings)
- Mobile: Optimized for small screens (smaller buttons and text)

### Auto-Filtering
The swiper automatically shows only:
- ✅ Active ads (`status: "active"`)
- ✅ Ads for homepage (`location: "home"`)
- ✅ Ads within date range (between startDate and endDate)

## Current Sample Ads

The system comes with sample data in `data/ads.json`:

```json
{
  "id": 1,
  "title": "Summer Collection Launch",
  "content": "<h3>New Summer Collection</h3><p>Discover our latest summer wear collection with up to 40% discount!</p>",
  "location": "home",
  "type": "banner",
  "status": "active",
  "startDate": "2026-01-01",
  "endDate": "2026-03-31",
  "link": "products.html"
}
```

## Customization

### Change Auto-Play Speed
Edit `js/main.js`, line ~630:
```javascript
this.autoPlayInterval = setInterval(() => {
    this.next();
}, 5000); // Change 5000 to desired milliseconds
```

### Change Animation Speed
Edit `css/style.css`, swiper-wrapper:
```css
transition: transform 0.5s ease-in-out; /* Change 0.5s */
```

### Styling the Slides
Edit `css/style.css`, `.swiper-slide` section to customize:
- Background colors
- Padding
- Text colors
- Font sizes

## Troubleshooting

**No ads showing?**
- Check that ads have `location: "home"` in admin panel
- Verify ads are set to `status: "active"`
- Make sure current date is between startDate and endDate

**Swiper not working?**
- Check browser console for JavaScript errors
- Ensure `main.js` is loaded after the HTML
- Verify the container ID is `secondaryAdBanner`

**Refresh ads without page reload:**
```javascript
// In browser console or custom script
if (window.adSwiper) {
    window.adSwiper.refresh();
}
```

## Admin Panel Location Fields

When creating ads, use these locations:
- `home` - Homepage swiper
- `products` - Products page banner
- `about` - About page banner
- `contact` - Contact page banner

Only ads with `location: "home"` will appear in the homepage swiper.
