// =====================
// KASHKHA - Main JavaScript
// =====================

// Cart data stored in localStorage
class ShoppingCart {
    constructor() {
        this.storageKey = 'kashkhaCart';
        this.items = [];
        this.loadFromLocal();
        this.syncFromRemote();
    }

    loadFromLocal() {
        const stored = localStorage.getItem(this.storageKey);
        this.items = stored ? JSON.parse(stored) : [];
    }

    async syncFromRemote() {
        if (!window.firebaseService) return;
        const user = window.firebaseService.getCurrentUser();
        if (!user) return;
        try {
            const remoteItems = await window.firebaseService.loadCart();
            if (Array.isArray(remoteItems)) {
                this.items = remoteItems;
                this.saveLocalOnly();
                this.updateCount();
            }
        } catch (error) {
            console.error('Failed to load cart from Firebase:', error);
        }
    }

    add(product, quantity, size, color, options = {}) {
        const pricing = getProductDisplayPrice(product);
        const unitPrice = options.price ?? pricing.price;
        const image = options.image ?? product.image;
        const item = {
            id: product.id,
            name: product.name,
            price: unitPrice,
            image,
            quantity,
            size,
            color,
            total: unitPrice * quantity
        };

        const existingItem = this.items.find(
            i => i.id === item.id && i.size === size && i.color === color
        );

        if (existingItem) {
            existingItem.quantity += quantity;
            existingItem.total = existingItem.price * existingItem.quantity;
        } else {
            this.items.push(item);
        }

        this.save();
        this.updateCount();
        this.showNotification('Added to cart!');
    }

    remove(index) {
        this.items.splice(index, 1);
        this.save();
        this.updateCount();
        this.render();
    }

    clear() {
        this.items = [];
        this.save();
        this.updateCount();
        this.render();
    }

    getTotal() {
        return this.items.reduce((sum, item) => sum + item.total, 0);
    }

    save() {
        this.saveLocalOnly();
        if (window.firebaseService && window.firebaseService.getCurrentUser()) {
            window.firebaseService.saveCart(this.items).catch(error => {
                console.error('Failed to save cart to Firebase:', error);
            });
        }
    }

    saveLocalOnly() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    }

    updateCount() {
        document.querySelectorAll('.cart-count').forEach(el => {
            el.textContent = this.items.length;
        });
    }

    render() {
        const cartItemsContainer = document.getElementById('cartItems');
        if (!cartItemsContainer) return;

        if (this.items.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align: center; color: #999;">Your cart is empty</p>';
            return;
        }

        cartItemsContainer.innerHTML = this.items.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Size: ${item.size} | Color: ${item.color}</p>
                    <p>Quantity: ${item.quantity} × ${formatPrice(item.price)}</p>
                </div>
                <div class="cart-item-total">
                    <p>${formatPrice(item.total)}</p>
                    <button onclick="cart.remove(${index})" class="btn btn-secondary" style="padding: 5px 10px; font-size: 0.8rem; margin-top: 5px;">Remove</button>
                </div>
            </div>
        `).join('');

        document.getElementById('cartTotal').textContent = formatPrice(this.getTotal());
    }

    showNotification(message) {
        // Create a simple notification
        const notif = document.createElement('div');
        notif.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--success-color);
            color: white;
            padding: 15px 25px;
            border-radius: 4px;
            z-index: 5000;
            animation: slideIn 0.3s ease;
        `;
        notif.textContent = message;
        document.body.appendChild(notif);

        setTimeout(() => {
            notif.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notif.remove(), 300);
        }, 2000);
    }
}

// Initialize cart
let cart = new ShoppingCart();

// Products and ads will be loaded from Firestore - make them global
window.productsDatabase = [];
window.adsDatabase = [];

// Shorthand references
let productsDatabase = window.productsDatabase;
let adsDatabase = window.adsDatabase;

function formatPrice(value) {
    const price = Number(value || 0);
    if (window.storeManager) {
        return storeManager.formatPrice(price);
    }
    return `₵${price.toFixed(2)}`;
}

function getStorePrice(product, storeName) {
    const store = (product.stores || []).find(s => s.name === storeName);
    if (store && Number.isFinite(Number(store.price))) return Number(store.price);
    return Number(product.price || 0);
}

function getStoreSalePrice(product, storeName) {
    const store = (product.stores || []).find(s => s.name === storeName);
    if (store && Number.isFinite(Number(store.salePrice))) return Number(store.salePrice);
    return null;
}

function getStoreSaleInfo(product, storeName, basePriceOverride = null) {
    const store = (product.stores || []).find(s => s.name === storeName);
    if (!store) {
        return { enabled: false, percent: 0, salePrice: null };
    }
    const percent = Number(store.salePercent || 0);
    const enabled = !!(store.saleEnabled || percent > 0 || store.salePrice);
    let salePrice = Number.isFinite(Number(store.salePrice)) ? Number(store.salePrice) : null;
    const basePrice = Number.isFinite(Number(basePriceOverride)) ? Number(basePriceOverride) : Number(store.price || 0);
    if (!salePrice && enabled && basePrice && percent > 0) {
        salePrice = Number((basePrice * (1 - percent / 100)).toFixed(2));
    }
    return { enabled, percent, salePrice };
}

function buildPriceOverrideKey(color, size) {
    const safeColor = color || 'Default';
    const safeSize = size || '';
    return `${safeColor}__${safeSize}`;
}

function getVariantOverridePrice(product, storeName, color, size) {
    const overrides = product.priceOverrides || {};
    const key = buildPriceOverrideKey(color, size);
    const entry = overrides[key];
    if (!entry || entry[storeName] === undefined || entry[storeName] === null) {
        return null;
    }
    const value = Number(entry[storeName]);
    return Number.isFinite(value) ? value : null;
}

function getVariantPrice(product, storeName, color, size) {
    const override = getVariantOverridePrice(product, storeName, color, size);
    if (override !== null) return override;
    return getStorePrice(product, storeName);
}

function normalizeProduct(product) {
    const normalized = { ...product };
    const parsedId = Number(normalized.id);
    const resolvedId = Number.isFinite(parsedId) && parsedId !== 0 ? parsedId : normalized.id;
    normalized.category = mapCategory(normalized.category, normalized.name);
    const stores = Array.isArray(normalized.stores) && normalized.stores.length > 0
        ? normalized.stores
        : [
            { name: 'Lebanon', price: Number(normalized.price || 0) },
            { name: 'Ghana', price: Number(normalized.price || 0) }
        ];

    stores.forEach(store => {
        const legacyPercent = Number(normalized.sale?.percent || normalized.salePercent || 0);
        if (!store.salePercent && legacyPercent) {
            store.salePercent = legacyPercent;
        }
        const enabled = store.saleEnabled || store.salePercent > 0 || store.salePrice;
        store.saleEnabled = !!enabled;
        if (enabled) {
            store.salePrice = getStoreSaleInfo({ stores: [store] }, store.name).salePrice;
        } else {
            store.salePrice = null;
        }
    });

    const colorImages = Array.isArray(normalized.colorImages) && normalized.colorImages.length > 0
        ? normalized.colorImages
        : [{ color: 'Default', images: normalized.image ? [{
            url: normalized.image,
            showInCard: true,
            showInGallery: true,
            isPrimary: true
        }] : [] }];

    const primaryImage = getPrimaryImage(colorImages) || normalized.image || '';
    const colors = getColorsFromGroups(colorImages, normalized.colors || []);

    return {
        ...normalized,
        id: resolvedId,
        stores,
        colorImages,
        colors,
        image: primaryImage,
        sizes: Array.isArray(normalized.sizes) ? normalized.sizes : [],
        stock: Number(normalized.stock || 0),
        priceOverrides: normalized.priceOverrides || {},
        description: normalized.description || '',
        featured: !!normalized.featured,
        new: !!normalized.new
    };
}

window.normalizeProduct = normalizeProduct;

function mapCategory(category, name) {
    const normalizedCategory = (category || '').toLowerCase();
    const lowerName = (name || '').toLowerCase();
    if (['hijabs', 'abayas', 'accessories'].includes(normalizedCategory)) {
        return normalizedCategory;
    }
    if (lowerName.includes('hijab')) return 'hijabs';
    if (lowerName.includes('abaya') || lowerName.includes('kimono')) return 'abayas';
    return 'accessories';
}

function getPrimaryImage(groups) {
    for (const group of groups) {
        const primary = (group.images || []).find(img => img.isPrimary);
        if (primary) return primary.url;
    }
    for (const group of groups) {
        const first = (group.images || [])[0];
        if (first) return first.url;
    }
    return '';
}

function getColorsFromGroups(groups, fallbackColors) {
    const colors = groups
        .map(group => group.color)
        .filter(color => color && color !== 'Default');
    if (colors.length > 0) return colors;
    return Array.isArray(fallbackColors) ? fallbackColors : [];
}

function getProductDisplayPrice(product, options = {}) {
    const store = window.storeManager ? storeManager.getCurrentStore() : { name: 'Ghana' };
    const color = options.color || null;
    const size = options.size || null;
    const basePrice = getVariantPrice(product, store.name, color, size);
    const saleInfo = getStoreSaleInfo(product, store.name, basePrice);
    const onSale = saleInfo.enabled && !!saleInfo.salePrice;
    const finalPrice = onSale ? saleInfo.salePrice : basePrice;
    return {
        price: finalPrice,
        basePrice,
        salePrice: saleInfo.salePrice,
        percent: saleInfo.percent,
        saleEnabled: saleInfo.enabled,
        storeName: store.name,
        onSale,
        originalPrice: basePrice
    };
}

function getSwatchColor(colorName) {
    const color = (colorName || '').toLowerCase();
    const map = {
        black: '#111111',
        white: '#ffffff',
        navy: '#1f2a44',
        beige: '#d8c4a3',
        brown: '#6f4e37',
        red: '#b23b3b',
        blue: '#3a6ea5',
        green: '#3b6f4e',
        gray: '#9c9c9c',
        grey: '#9c9c9c',
        pink: '#d989a6',
        purple: '#6c4a7b',
        cream: '#efe7d8',
        gold: '#b58b3f'
    };
    return map[color] || '#d4d4d4';
}

function getCardImages(product, color) {
    const groups = product.colorImages || [];
    let group = groups.find(g => g.color === color) || groups[0];
    if (!group) return [];
    const images = (group.images || []).filter(img => img.showInCard !== false);
    return images.length > 0 ? images : group.images || [];
}

// Load products from Firestore only (admin dashboard manages products)
async function loadProductsFromFirestore() {
    try {
        if (window.firebaseService) {
            const products = await window.firebaseService.getProducts();
            window.productsDatabase = (products || []).map(product => normalizeProduct(product));
            productsDatabase = window.productsDatabase;
            console.log('Loaded', productsDatabase.length, 'products from Firestore');
            refreshProductSections();
            return;
        }

        console.log('Firebase not available - no products loaded');
        window.productsDatabase = [];
        productsDatabase = window.productsDatabase;
        refreshProductSections();
    } catch (error) {
        console.error('Error loading products:', error);
        window.productsDatabase = [];
        productsDatabase = window.productsDatabase;
        refreshProductSections();
    }
}

function refreshProductSections() {
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        loadFeaturedProducts();
    }
    loadNewInProducts();
    loadSaleProducts();
}

// Load ads from Firestore only (admin dashboard manages ads)
async function loadAdsFromFirestore() {
    try {
        if (window.firebaseService) {
            window.adsDatabase = await window.firebaseService.getAds();
            adsDatabase = window.adsDatabase;
            console.log('Loaded', adsDatabase.length, 'ads from Firestore');
        } else {
            console.log('Firebase not available - no ads loaded');
            window.adsDatabase = [];
            adsDatabase = window.adsDatabase;
        }
        loadAds();

        if (window.adSwiper) {
            window.adSwiper.refresh();
        }
    } catch (error) {
        console.error('Error loading ads:', error);
        window.adsDatabase = [];
        adsDatabase = window.adsDatabase;
    }
}

window.productsLoaded = window.productsLoaded || loadProductsFromFirestore();
window.adsLoaded = window.adsLoaded || loadAdsFromFirestore();

// Sample products fallback
function getSampleProducts() {
    return [
        // NEW IN PRODUCTS (16)
        {
            id: 1,
            name: 'Elegant Floral Maxi Dress',
            category: 'dresses',
            price: 129.99,
            image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop',
            description: 'Beautiful floral maxi dress perfect for summer events. Features a flowing silhouette and vibrant floral print.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['Floral Blue', 'Floral Pink', 'Floral Yellow'],
            stock: 35,
            featured: false,
            rating: 4.9,
            sale: false,
            new: true
        },
        {
            id: 2,
            name: 'Premium Silk Chiffon Hijab',
            category: 'chiffon-hijabs',
            price: 45.99,
            image: 'https://images.unsplash.com/photo-1583292650898-7d22cd27ca6f?w=600&h=800&fit=crop',
            description: 'Luxurious silk chiffon hijab with smooth texture and elegant drape. Perfect for everyday wear.',
            sizes: ['One Size'],
            colors: ['Black', 'Navy', 'Burgundy', 'Beige', 'White', 'Emerald'],
            stock: 100,
            featured: false,
            rating: 4.8,
            sale: false,
            new: true
        },
        {
            id: 4,
            name: 'Pleated Chiffon Hijab Set',
            category: 'pleated-chiffon',
            price: 52.99,
            image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&h=800&fit=crop',
            description: 'Elegant pleated chiffon hijab with matching undercap. Adds texture and dimension.',
            sizes: ['One Size'],
            colors: ['Dusty Rose', 'Mint', 'Lavender', 'Pearl'],
            stock: 60,
            featured: false,
            rating: 4.6,
            sale: false,
            new: true
        },
        {
            id: 5,
            name: 'Bohemian Summer Top',
            category: 'tops',
            price: 79.99,
            image: 'https://images.unsplash.com/photo-1564859228273-274232fdb516?w=600&h=800&fit=crop',
            description: 'Flowy bohemian top with delicate embroidery. Perfect for summer festivals and beach days.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['White', 'Cream', 'Sage Green'],
            stock: 40,
            featured: false,
            rating: 4.7,
            sale: false,
            new: true
        },
        {
            id: 7,
            name: 'Matching Hijab & Abaya Set',
            category: 'matching-sets',
            price: 149.99,
            image: 'https://images.unsplash.com/photo-1609505848912-b7c3b8b4beda?w=600&h=800&fit=crop',
            description: 'Elegant matching hijab and abaya set. Coordinated colors for a polished look.',
            sizes: ['S', 'M', 'L', 'XL'],
            colors: ['Black', 'Navy', 'Charcoal', 'Mocha'],
            stock: 30,
            featured: false,
            rating: 4.9,
            sale: false,
            new: true
        },
        {
            id: 8,
            name: 'Pashmina Shawl Hijab',
            category: 'pashmina',
            price: 58.99,
            image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&h=800&fit=crop',
            description: 'Soft pashmina shawl hijab with beautiful texture. Can be styled multiple ways.',
            sizes: ['One Size'],
            colors: ['Camel', 'Grey', 'Burgundy', 'Navy', 'Black'],
            stock: 55,
            featured: false,
            rating: 4.7,
            sale: false,
            new: true
        },
        {
            id: 9,
            name: 'Summer Silk Blouse',
            category: 'tops',
            price: 99.99,
            image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&fit=crop',
            description: 'Lightweight silk blouse with elegant details. Perfect for office or casual outings.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['White', 'Cream', 'Powder Blue', 'Blush'],
            stock: 50,
            featured: false,
            rating: 4.8,
            sale: false,
            new: true
        },
        {
            id: 10,
            name: 'Wide-Leg Linen Pants',
            category: 'pants',
            price: 89.99,
            image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&fit=crop',
            description: 'Comfortable wide-leg linen pants. Breathable and perfect for warm weather.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['White', 'Beige', 'Light Brown'],
            stock: 35,
            featured: false,
            rating: 4.6,
            sale: false,
            new: true
        },

        // SALE PRODUCTS (8)
        {
            id: 3,
            name: 'Casual Linen Shirt Dress',
            category: 'dresses',
            price: 89.99,
            salePrice: 59.99,
            image: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=600&h=800&fit=crop',
            description: 'Comfortable linen shirt dress with button-down front. Perfect for casual daywear.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['White', 'Beige', 'Light Blue'],
            stock: 45,
            featured: false,
            rating: 4.7,
            sale: true,
            new: false
        },
        {
            id: 6,
            name: 'Classic White Shirt',
            category: 'shirts',
            price: 69.99,
            salePrice: 39.99,
            image: 'https://images.unsplash.com/photo-1624206112918-f140f087f9b5?w=600&h=800&fit=crop',
            description: 'Timeless white button-down shirt. Essential wardrobe staple for any occasion.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['White', 'Navy', 'Green'],
            stock: 40,
            featured: false,
            rating: 4.5,
            sale: true,
            new: false
        },
        {
            id: 11,
            name: 'Striped Cotton Top',
            category: 'tops',
            price: 54.99,
            salePrice: 29.99,
            image: 'https://images.unsplash.com/photo-1516898424807-e3c6f5c0a3cd?w=600&h=800&fit=crop',
            description: 'Classic striped cotton top. Versatile and perfect for layering.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['Navy/White', 'Black/White', 'Red/White'],
            stock: 70,
            featured: false,
            rating: 4.4,
            sale: true,
            new: false
        },
        {
            id: 12,
            name: 'Summer Denim Shorts',
            category: 'shorts',
            price: 74.99,
            salePrice: 44.99,
            image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=600&h=800&fit=crop',
            description: 'Stylish denim shorts perfect for summer. Available in multiple washes.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['Light Blue', 'Dark Blue', 'Black'],
            stock: 80,
            featured: false,
            rating: 4.6,
            sale: true,
            new: false
        },
        {
            id: 13,
            name: 'Floral Print Jumpsuit',
            category: 'jumpsuits',
            price: 119.99,
            salePrice: 79.99,
            image: 'https://images.unsplash.com/photo-1550314471-b5ded41bfa3c?w=600&h=800&fit=crop',
            description: 'Stunning floral print jumpsuit. One-piece elegance for any occasion.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['Floral Mix', 'Purple Floral', 'Rose Floral'],
            stock: 25,
            featured: false,
            rating: 4.8,
            sale: true,
            new: false
        },
        {
            id: 14,
            name: 'Lightweight Cardigan',
            category: 'cardigans',
            price: 84.99,
            salePrice: 54.99,
            image: 'https://images.unsplash.com/photo-1551133573-3f414e25aaed?w=600&h=800&fit=crop',
            description: 'Soft lightweight cardigan perfect for layering. Available in neutral tones.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['Cream', 'Grey', 'Blush Pink', 'Sage'],
            stock: 60,
            featured: false,
            rating: 4.7,
            sale: true,
            new: false
        },
        {
            id: 15,
            name: 'Lace Evening Dress',
            category: 'dresses',
            price: 159.99,
            salePrice: 99.99,
            image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600&h=800&fit=crop',
            description: 'Elegant lace evening dress. Perfect for special occasions and celebrations.',
            sizes: ['XS', 'S', 'M', 'L', 'XL'],
            colors: ['Black', 'Navy', 'Burgundy', 'Emerald'],
            stock: 20,
            featured: false,
            rating: 4.9,
            sale: true,
            new: false
        }
    ];
}

// Sample ads fallback
function getSampleAds() {
    return [
        {
            id: 1,
            title: 'Summer Collection Launch',
            content: '<h3>New Summer Collection</h3><p>Discover our latest summer wear collection with up to 40% discount!</p>',
            location: 'home',
            type: 'banner',
            status: 'active',
            startDate: '2026-01-01',
            endDate: '2026-03-31'
        },
        {
            id: 2,
            title: 'Weekend Sale',
            content: '<h3>50% OFF this Weekend</h3><p>Limited time offer on selected items!</p>',
            location: 'products',
            type: 'banner',
            status: 'active',
            startDate: '2026-02-01',
            endDate: '2026-02-05'
        }
    ];
}

// Load products for homepage carousel
function loadNewInProducts() {
    renderCategorySection('newInHijabs', product => product.new && product.category === 'hijabs');
    renderCategorySection('newInAbayas', product => product.new && product.category === 'abayas');
    renderCategorySection('newInAccessories', product => product.new && product.category === 'accessories');
}

function loadSaleProducts() {
    renderCategorySection('saleHijabs', product => getProductDisplayPrice(product).saleEnabled && product.category === 'hijabs');
    renderCategorySection('saleAbayas', product => getProductDisplayPrice(product).saleEnabled && product.category === 'abayas');
    renderCategorySection('saleAccessories', product => getProductDisplayPrice(product).saleEnabled && product.category === 'accessories');
}

function renderCategorySection(containerId, filterFn) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const items = productsDatabase.filter(filterFn);
    if (items.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:20px;color:#999;">No products available</p>';
        return;
    }

    container.innerHTML = items.map(product => buildProductCard(product)).join('');
    initProductCards(container);
}

// Load reviews from Firestore or fallback to sample data
async function loadReviews() {
    const container = document.getElementById('reviewsContainer');
    const countElement = document.getElementById('reviewCount');
    if (!container) return;

    let reviews = [];

    if (window.firebaseService) {
        try {
            reviews = await window.firebaseService.getReviews();
        } catch (error) {
            console.error('Failed to load reviews:', error);
        }
    }

    if (!reviews || reviews.length === 0) {
        reviews = [
            { name: 'Sara', product: 'Chiffon Hijab - Iron', rating: 5, text: 'Stunning! The fabric the colors it\'s all amazing I looooooove all the items' },
            { name: 'Nada basil', product: 'Chiffon Hijab - Navy', rating: 5, text: 'Simply perfect Please do more shades Love it more than old shiffon It fits under the clothes perfectly' },
            { name: 'Aya kadhim', product: 'Linen Belted Dress - Olive', rating: 5, text: 'I love it The best quality I love wearing this outfit' },
            { name: 'Amara Johnson', product: 'Elegant Floral Maxi Dress', rating: 5, text: 'Absolutely gorgeous! The quality is exceptional and shipping was super fast' },
            { name: 'Zainab Hassan', product: 'Premium Silk Chiffon Hijab', rating: 5, text: 'Perfect fit and amazing fabric. Highly recommend this store!' },
            { name: 'Leila Mohamed', product: 'Casual Linen Shirt Dress', rating: 5, text: 'Love the comfort and style. This is my third purchase!' },
            { name: 'Fatima Ali', product: 'Bohemian Summer Top', rating: 5, text: 'Such beautiful embroidery work. Worth every penny!' },
            { name: 'Hana Smith', product: 'Matching Hijab & Abaya Set', rating: 5, text: 'The colors are vibrant and the quality is premium' },
            { name: 'Mariam Khan', product: 'Pashmina Shawl Hijab', rating: 5, text: 'Soft and elegant. Perfect for any occasion' },
            { name: 'Yasmin Ibrahim', product: 'Summer Silk Blouse', rating: 5, text: 'Runs true to size and the fabric is divine' },
            { name: 'Dana Mitchell', product: 'Wide-Leg Linen Pants', rating: 5, text: 'Breathable and comfortable. Exactly what I was looking for' },
            { name: 'Sophia Williams', product: 'Striped Cotton Top', rating: 5, text: 'Great quality for the price. Will be ordering again' }
        ];
    }

    // Render reviews as cards without images
    container.innerHTML = reviews.map(review => `
        <div class="review-card">
            <div class="review-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</div>
            <p class="review-text">"${review.text}"</p>
            <div class="review-author">${review.name}</div>
            <div class="review-product">${review.product}</div>
        </div>
    `).join('');

    // Update review count
    const totalReviews = 481 + reviews.length;
    if (countElement) {
        countElement.textContent = `from ${totalReviews} reviews`;
    }

    // Create indicator dots
    createCarouselDots('reviewsContainer', 'reviewsDots', 3); // 3 items per view for reviews

    // Start auto-scroll
    startAutoScroll('reviewsContainer', 7000);
}

// Scroll carousel function
function scrollCarousel(containerId, direction) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const scrollAmount = 300;
    container.scrollBy({
        left: direction > 0 ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
    });
}

// Auto-scroll carousels
const autoScrollIntervals = {};
const dotsIntervals = {};

// Create carousel indicator dots
function createCarouselDots(containerId, dotsId, itemsPerView = 3) {
    const container = document.getElementById(containerId);
    const dotsContainer = document.getElementById(dotsId);
    
    if (!container || !dotsContainer) return;

    // Calculate number of dots needed
    const items = container.querySelectorAll(':scope > *').length;
    const numDots = Math.ceil(items / itemsPerView);
    
    // Create dots
    dotsContainer.innerHTML = '';
    for (let i = 0; i < numDots; i++) {
        const dot = document.createElement('div');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.onclick = () => scrollToIndex(containerId, dotsId, i, itemsPerView);
        dotsContainer.appendChild(dot);
    }
    
    // Set up scroll listener to update active dot
    container.addEventListener('scroll', () => updateActiveDot(containerId, dotsId, itemsPerView), { passive: true });
}

// Update active dot based on scroll position
function updateActiveDot(containerId, dotsId, itemsPerView = 3) {
    const container = document.getElementById(containerId);
    const dotsContainer = document.getElementById(dotsId);
    
    if (!container || !dotsContainer) return;

    const dots = dotsContainer.querySelectorAll('.carousel-dot');
    const itemWidth = container.scrollWidth / container.querySelectorAll(':scope > *').length;
    const activeIndex = Math.round(container.scrollLeft / (itemWidth * itemsPerView));
    
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === activeIndex % dots.length);
    });
}

// Scroll carousel to specific index
function scrollToIndex(containerId, dotsId, index, itemsPerView = 3) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const items = container.querySelectorAll(':scope > *');
    const itemWidth = container.clientWidth / itemsPerView;
    const targetScroll = index * itemWidth * itemsPerView;
    
    container.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
    });
    
    // Update dots immediately
    updateActiveDot(containerId, dotsId, itemsPerView);
}

// Enable touch/swipe gestures on carousels
function enableSwipeGestures(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let startX = 0;
    let scrollLeft = 0;
    let isDown = false;

    // Mouse events
    container.addEventListener('mousedown', (e) => {
        isDown = true;
        container.style.cursor = 'grabbing';
        startX = e.pageX - container.offsetLeft;
        scrollLeft = container.scrollLeft;
    });

    container.addEventListener('mouseleave', () => {
        isDown = false;
        container.style.cursor = 'grab';
    });

    container.addEventListener('mouseup', () => {
        isDown = false;
        container.style.cursor = 'grab';
    });

    container.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - container.offsetLeft;
        const walk = (x - startX) * 2; // Scroll speed multiplier
        container.scrollLeft = scrollLeft - walk;
    });

    // Touch events for mobile
    let touchStartX = 0;
    let touchScrollLeft = 0;

    container.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].pageX;
        touchScrollLeft = container.scrollLeft;
    }, { passive: true });

    container.addEventListener('touchmove', (e) => {
        const touchX = e.touches[0].pageX;
        const walk = (touchStartX - touchX) * 1.5; // Swipe sensitivity
        container.scrollLeft = touchScrollLeft + walk;
    }, { passive: true });

    // Set cursor style
    container.style.cursor = 'grab';
}

function startAutoScroll(containerId, interval = 5000) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Enable swipe gestures
    enableSwipeGestures(containerId);

    // Clear existing interval if any
    if (autoScrollIntervals[containerId]) {
        clearInterval(autoScrollIntervals[containerId]);
    }

    // Auto-scroll function
    const autoScroll = () => {
        const scrollAmount = 300;
        container.scrollBy({
            left: scrollAmount,
            behavior: 'smooth'
        });

        // Reset scroll to beginning when reaching end
        setTimeout(() => {
            if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 10) {
                container.scrollLeft = 0;
            }
        }, 500);
    };

    // Start auto-scroll interval
    autoScrollIntervals[containerId] = setInterval(autoScroll, interval);

    // Stop auto-scroll on user interaction (hover, touch, or mouse drag)
    container.addEventListener('mouseenter', () => {
        clearInterval(autoScrollIntervals[containerId]);
    });

    container.addEventListener('mouseleave', () => {
        autoScrollIntervals[containerId] = setInterval(autoScroll, interval);
    });

    container.addEventListener('touchstart', () => {
        clearInterval(autoScrollIntervals[containerId]);
    }, { passive: true });

    container.addEventListener('touchend', () => {
        setTimeout(() => {
            autoScrollIntervals[containerId] = setInterval(autoScroll, interval);
        }, 3000); // Resume auto-scroll 3 seconds after touch ends
    }, { passive: true });
}

// Update cart count on page load
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Page loaded, initializing...');

    wishlist.loadFromLocal();
    window.productsLoaded = window.productsLoaded || loadProductsFromFirestore();
    window.adsLoaded = window.adsLoaded || loadAdsFromFirestore();

    await window.productsLoaded;
    await window.adsLoaded;

    console.log('Data loaded. Products:', productsDatabase.length);
    cart.updateCount();
    wishlist.updateUI();
    loadAds();
    initializeModals();
    initializeNavigation();
    initializeFAQ();
    initializeNewsletterForm();
    initializeContactForm();
    await loadReviews();

    window.addEventListener('storeChanged', () => {
        loadNewInProducts();
        loadSaleProducts();
        loadFeaturedProducts();
    });

    window.addEventListener('authChanged', () => {
        cart.syncFromRemote();
        wishlist.syncFromRemote();
    });
});

// Load ads from database
function loadAds() {
    const locations = ['home', 'products', 'about', 'contact'];
    locations.forEach(location => {
        const container = document.getElementById(location === 'home' ? 'mainAdBanner' : (
            location === 'products' ? 'shopAdBanner' : (
            location === 'about' ? 'aboutAdBanner' : 'contactAdBanner'
        )));
        
        if (container) {
            const ad = adsDatabase.find(a => a.location === location && a.status === 'active');
            if (ad) {
                container.innerHTML = `<div class="ad-content">${ad.content}</div>`;
            }
        }
    });

    // Load ads carousel for home page
    loadAdsCarousel();
}

function buildProductCard(product) {
    const pricing = getProductDisplayPrice(product);
    const colorGroups = (product.colorImages || []).filter(group => group.color && group.color !== 'Default');
    const defaultColor = colorGroups[0]?.color || 'Default';
    const images = getCardImages(product, defaultColor);
    const swatches = colorGroups.map(group => `
        <button class="color-swatch" data-color="${group.color}" style="background:${getSwatchColor(group.color)}" title="${group.color}"></button>
    `).join('');

    return `
        <div class="product-card" data-product-id="${product.id}" data-selected-color="${defaultColor}">
            <div class="product-image">
                <div class="product-image-swiper">
                    ${images.map((img, index) => `
                        <img class="swiper-image" src="${img.url}" alt="${product.name}" style="display:${index === 0 ? 'block' : 'none'};">
                    `).join('')}
                </div>
                <div class="product-badges">
                    ${product.new ? '<span class="badge">New</span>' : ''}
                    ${pricing.saleEnabled ? `<span class="badge sale">-${pricing.percent}%</span>` : ''}
                    ${product.stock === 0 ? '<span class="badge sold-out">Sold out</span>' : ''}
                </div>
                <button class="wishlist-btn" onclick="event.stopPropagation()">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-pricing">
                    ${pricing.saleEnabled && pricing.salePrice ? `<span class="product-original-price">${formatPrice(pricing.basePrice)}</span>` : ''}
                    <span class="product-price">${formatPrice(pricing.price)}</span>
                </div>
                ${swatches ? `<div class="product-color-swatches">${swatches}</div>` : ''}
            </div>
        </div>
    `;
}

function updateCardImages(card, color) {
    const productId = parseInt(card.getAttribute('data-product-id'));
    const product = productsDatabase.find(p => p.id === productId);
    if (!product) return;

    const images = getCardImages(product, color);
    const swiper = card.querySelector('.product-image-swiper');
    if (!swiper) return;

    swiper.innerHTML = images.map((img, index) => `
        <img class="swiper-image" src="${img.url}" alt="${product.name}" style="display:${index === 0 ? 'block' : 'none'};">
    `).join('');

    card.setAttribute('data-selected-color', color);
    card.querySelectorAll('.color-swatch').forEach(swatch => {
        swatch.classList.toggle('active', swatch.getAttribute('data-color') === color);
    });

    new ProductImageSwiper(swiper);
}

function initProductCards(container) {
    if (!container) return;

    container.querySelectorAll('.product-card').forEach(card => {
        const swiper = card.querySelector('.product-image-swiper');
        if (swiper) {
            new ProductImageSwiper(swiper);
        }

        const stopClick = (event) => {
            event.stopPropagation();
        };

        card.querySelectorAll('.swiper-control, .swiper-indicator, .product-image-swiper').forEach(elem => {
            elem.addEventListener('click', stopClick);
        });

        // Wishlist button click handler
        const wishlistBtn = card.querySelector('.wishlist-btn');
        if (wishlistBtn) {
            const productId = parseInt(card.getAttribute('data-product-id'));
            
            // Apply active class if already in wishlist
            if (wishlist.has(productId)) {
                wishlistBtn.classList.add('active');
            }
            
            wishlistBtn.addEventListener('click', (event) => {
                event.stopPropagation();
                const isAdded = wishlist.toggle(productId);
                if (isAdded) {
                    wishlistBtn.classList.add('active');
                } else {
                    wishlistBtn.classList.remove('active');
                }
            });
        }

        const colorSwatches = card.querySelectorAll('.color-swatch');
        if (colorSwatches.length > 0) {
            const defaultColor = card.getAttribute('data-selected-color');
            colorSwatches.forEach(swatch => {
                swatch.classList.toggle('active', swatch.getAttribute('data-color') === defaultColor);
                swatch.addEventListener('click', (event) => {
                    event.stopPropagation();
                    const color = swatch.getAttribute('data-color');
                    updateCardImages(card, color);
                });
            });
        }

        card.addEventListener('click', function() {
            const productId = parseInt(card.getAttribute('data-product-id'));
            const product = productsDatabase.find(p => p.id === productId);
            if (product) openProductModal(product.id, card.getAttribute('data-selected-color'));
        });
    });
}

function loadAdsCarousel() {
    const container = document.getElementById('adsCarouselContainer');
    if (!container) return;

    const homeAds = adsDatabase.filter(a => a.status === 'active').slice(0, 4);
    
    // If no ads, create default promotional cards
    const adsToDisplay = homeAds.length > 0 ? homeAds : [
        { title: 'YOUR ORDERS GIVE', content: '15% of every purchase supports local communities', link: '#' },
        { title: 'EXCLUSIVE OFFER', content: 'Join our newsletter for 20% off your first purchase', link: '#' },
        { title: 'FREE SHIPPING', content: 'On orders over ₵200 within Accra', link: '#' },
        { title: 'QUALITY ASSURED', content: 'Premium fabrics sourced from the finest suppliers', link: '#' }
    ];

    container.innerHTML = adsToDisplay.map(ad => `
        <div class="ad-carousel-card">
            <h3>${ad.title || ad.name || 'Promotional Offer'}</h3>
            <p>${ad.content}</p>
            <a href="${ad.link || '#'}" class="banner-btn">Learn More</a>
        </div>
    `).join('');

    // Create indicator dots
    createCarouselDots('adsCarouselContainer', 'adsDots', 2); // 2 items per view for ads

    // Start auto-scroll for ads carousel
    startAutoScroll('adsCarouselContainer', 5000);
}

// Modal Management
function initializeModals() {
    const modals = document.querySelectorAll('.modal');
    
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close-btn');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
                modal.style.display = 'none';
            });
        }
    });

    // Close modal when clicking outside
    document.addEventListener('click', (e) => {
        modals.forEach(modal => {
            if (e.target === modal) {
                modal.classList.remove('active');
                modal.style.display = 'none';
            }
        });
    });

    // Close modal with ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            modals.forEach(modal => {
                if (modal.classList.contains('active') || modal.style.display === 'block') {
                    modal.classList.remove('active');
                    modal.style.display = 'none';
                }
            });
        }
    });

    // Cart link
    const cartLink = document.querySelector('.cart-link');
    if (cartLink) {
        cartLink.addEventListener('click', (e) => {
            e.preventDefault();
            const cartModal = document.getElementById('cartModal');
            if (cartModal) {
                cart.render();
                cartModal.classList.add('active');
            }
        });
    }

    // Checkout button
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openCheckoutModal();
        });
    }

    // Checkout form
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', submitOrder);
    }
}

// Cart Modal Function
function openCartModal() {
    const cartModal = document.getElementById('cartModal');
    if (cartModal) {
        cart.render();
        cartModal.classList.add('active');
    }
}

// Checkout Functions
function openCheckoutModal() {
    const cartItems = cart.items;
    if (cartItems.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const cartModal = document.getElementById('cartModal');
    const checkoutModal = document.getElementById('checkoutModal');
    const checkoutSummary = document.getElementById('checkoutSummary');
    const checkoutTotal = document.getElementById('checkoutTotal');

    if (!checkoutModal) return;

    // Close cart modal
    if (cartModal) cartModal.style.display = 'none';

    // Display order summary
    checkoutSummary.innerHTML = cartItems.map(item => `
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #eee;">
            <div>
                <strong>${item.name}</strong><br>
                <small>Size: ${item.size} | Color: ${item.color}</small><br>
                <small>${item.quantity} × ${formatPrice(item.price)}</small>
            </div>
            <div style="text-align: right;">
                <strong>${formatPrice(item.total)}</strong>
            </div>
        </div>
    `).join('');
    
    checkoutTotal.textContent = formatPrice(cart.getTotal());
    checkoutModal.style.display = 'block';
}

async function submitOrder(event) {
    event.preventDefault();

    const customerName = document.getElementById('customerName').value;
    const customerEmail = document.getElementById('customerEmail').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const customerAddress = document.getElementById('customerAddress').value;
    const customerNotes = document.getElementById('customerNotes').value;

    const orderData = {
        customer: {
            name: customerName,
            email: customerEmail,
            phone: customerPhone,
            address: customerAddress,
            notes: customerNotes
        },
        items: cart.items,
        total: cart.getTotal(),
        orderDate: new Date().toLocaleString(),
        store: window.storeManager ? window.storeManager.getCurrentStoreName() : 'Unknown'
    };

    try {
        // First get admin email from settings
        const settings = await window.firebaseService.getSettings();
        const adminEmail = settings.storeEmail || 'admin@kashkha.com';

        // Initialize EmailJS (you'll need to replace these with your actual IDs from emailjs.com)
        emailjs.init('YOUR_PUBLIC_KEY'); // Get this from emailjs.com

        // Prepare email content
        const itemsList = orderData.items.map(item => 
            `${item.name} - ${item.color} (Size: ${item.size}) x ${item.quantity} = ${formatPrice(item.total)}`
        ).join('\n');

        const templateParams = {
            to_email: adminEmail,
            from_name: customerName,
            from_email: customerEmail,
            phone: customerPhone,
            address: customerAddress,
            notes: customerNotes || 'No additional notes',
            order_items: itemsList,
            total: formatPrice(orderData.total),
            order_date: orderData.orderDate,
            store: orderData.store
        };

        // Send email (you'll need to create a template on emailjs.com and get the template ID)
        await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams);

        // Save order to Firebase
        if (window.firebaseService) {
            await window.firebaseService.saveOrder(orderData);
        }

        // Clear cart
        cart.clear();

        // Show success message
        alert('Order placed successfully! You will receive a confirmation email shortly.');

        // Close checkout modal
        const checkoutModal = document.getElementById('checkoutModal');
        if (checkoutModal) checkoutModal.style.display = 'none';

        // Reset form
        document.getElementById('checkoutForm').reset();

    } catch (error) {
        console.error('Order submission failed:', error);
        alert('Failed to submit order. Please try again or contact support.');
    }
}

// Search Modal Function
function openSearchModal() {
    const modal = document.getElementById('searchModal');
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    
    if (modal) {
        modal.style.display = 'block';
        setTimeout(() => {
            if (searchInput) searchInput.focus();
        }, 100);
    }

    // Search functionality
    if (searchInput) {
        searchInput.oninput = (e) => {
            const query = e.target.value.trim().toLowerCase();
            
            if (!query) {
                searchResults.innerHTML = '<p class="search-hint">Start typing to search products...</p>';
                return;
            }

            const results = productsDatabase.filter(product => {
                const name = product.name.toLowerCase();
                const category = (product.category || '').toLowerCase();
                const subcategory = (product.subcategory || '').toLowerCase();
                
                return name.includes(query) || 
                       category.includes(query) || 
                       subcategory.includes(query);
            });

            if (results.length === 0) {
                searchResults.innerHTML = '<p class="no-results">No products found matching "' + e.target.value + '"</p>';
                return;
            }

            searchResults.innerHTML = '<div class="search-results-grid"></div>';
            const grid = searchResults.querySelector('.search-results-grid');
            
            results.slice(0, 12).forEach(product => {
                const pricing = getProductDisplayPrice(product);
                const card = document.createElement('div');
                card.className = 'search-result-item';
                card.onclick = () => {
                    modal.style.display = 'none';
                    searchInput.value = '';
                    openProductModal(product.id);
                };

                let priceHTML = '';
                if (pricing.onSale) {
                    priceHTML = `
                        <div class="product-price">
                            <span class="sale-price">₵${pricing.price.toFixed(2)}</span>
                            <span class="original-price">₵${pricing.originalPrice.toFixed(2)}</span>
                        </div>
                    `;
                } else {
                    priceHTML = `<div class="product-price">₵${pricing.price.toFixed(2)}</div>`;
                }

                card.innerHTML = `
                    <div class="search-result-image">
                        <img src="${product.image}" alt="${product.name}">
                    </div>
                    <div class="search-result-info">
                        <h4>${product.name}</h4>
                        ${priceHTML}
                    </div>
                `;
                grid.appendChild(card);
            });

            if (results.length > 12) {
                const more = document.createElement('p');
                more.className = 'search-more';
                more.textContent = `Showing 12 of ${results.length} results`;
                searchResults.appendChild(more);
            }
        };
    }
}

// =====================
// WISHLIST FUNCTIONALITY
// =====================

const wishlist = {
    storageKey: 'kashkha_wishlist',
    items: [],

    loadFromLocal() {
        const stored = localStorage.getItem(this.storageKey);
        this.items = stored ? JSON.parse(stored) : [];
    },

    async syncFromRemote() {
        if (!window.firebaseService) return;
        const user = window.firebaseService.getCurrentUser();
        if (!user) return;
        try {
            const remoteItems = await window.firebaseService.loadWishlist();
            if (Array.isArray(remoteItems)) {
                this.items = remoteItems;
                this.saveLocalOnly();
                this.updateUI();
            }
        } catch (error) {
            console.error('Failed to load wishlist from Firebase:', error);
        }
    },
    
    get() {
        return this.items;
    },
    
    save(items) {
        this.items = items;
        this.saveLocalOnly();
        if (window.firebaseService && window.firebaseService.getCurrentUser()) {
            window.firebaseService.saveWishlist(this.items).catch(error => {
                console.error('Failed to save wishlist to Firebase:', error);
            });
        }
    },

    saveLocalOnly() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    },
    
    add(productId) {
        const items = this.get();
        if (!items.includes(productId)) {
            items.push(productId);
            this.save(items);
            this.updateUI();
            return true;
        }
        return false;
    },
    
    remove(productId) {
        let items = this.get();
        items = items.filter(id => id !== productId);
        this.save(items);
        this.updateUI();
        return true;
    },
    
    toggle(productId) {
        const items = this.get();
        if (items.includes(productId)) {
            this.remove(productId);
            return false;
        } else {
            this.add(productId);
            return true;
        }
    },
    
    has(productId) {
        return this.get().includes(productId);
    },
    
    clear() {
        this.items = [];
        localStorage.removeItem(this.storageKey);
        if (window.firebaseService && window.firebaseService.getCurrentUser()) {
            window.firebaseService.saveWishlist([]).catch(error => {
                console.error('Failed to clear wishlist in Firebase:', error);
            });
        }
        this.updateUI();
    },
    
    updateUI() {
        // Update all wishlist buttons
        document.querySelectorAll('.wishlist-btn').forEach(btn => {
            const card = btn.closest('.product-card');
            if (!card) return;
            
            const productId = parseInt(card.getAttribute('data-product-id'));
            if (this.has(productId)) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    },
    
    getProducts() {
        const items = this.get();
        return items.map(id => productsDatabase.find(p => p.id === id)).filter(p => p);
    }
};

// Wishlist Modal Function - Display All Products
function openWishlistModal() {
    const allProducts = productsDatabase || [];
    const wishlistIds = wishlist.get();
    
    // Create modal overlay
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:100000;animation:fadeIn 0.3s ease;overflow-y:auto;padding:20px;';
    
    // Create modal content
    const content = document.createElement('div');
    content.style.cssText = 'background:white;padding:30px;border-radius:12px;max-width:900px;box-shadow:0 10px 40px rgba(0,0,0,0.3);animation:slideUp 0.3s ease;width:100%;max-height:90vh;display:flex;flex-direction:column;';
    
    if (allProducts.length === 0) {
        content.innerHTML = `
            <div style="text-align:center;">
                <i class="fas fa-heart" style="font-size:48px;color:#ddd;margin-bottom:20px;display:block;"></i>
                <h2 style="margin-bottom:15px;color:#2d2d2d;">No Products Available</h2>
                <p style="color:#666;margin-bottom:25px;line-height:1.6;">Products are loading. Please try again in a moment.</p>
                <button onclick="this.closest('.wishlist-modal').remove()" style="background:#000;color:white;border:none;padding:12px 30px;border-radius:6px;cursor:pointer;font-size:14px;font-weight:600;transition:all 0.3s;">
                    Close
                </button>
            </div>
        `;
    } else {
        content.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;border-bottom:2px solid #f0f0f0;padding-bottom:15px;">
                <h2 style="color:#2d2d2d;margin:0;font-size:24px;">All Products <span style="font-size:16px;color:#999;">(${allProducts.length})</span></h2>
                <div style="display:flex;gap:10px;">
                    <button onclick="wishlist.clear();this.closest('.wishlist-modal').remove();openWishlistModal();" style="background:#e74c3c;color:white;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;transition:all 0.3s;" title="Clear wishlist">
                        <i class="fas fa-trash"></i> Clear Wishlist
                    </button>
                    <button onclick="this.closest('.wishlist-modal').remove()" style="background:#f0f0f0;color:#2d2d2d;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600;transition:all 0.3s;">
                        Close
                    </button>
                </div>
            </div>
            <div style="flex:1;overflow-y:auto;margin-bottom:20px;">
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:15px;">
                    ${allProducts.map(product => {
                        const isInWishlist = wishlistIds.includes(product.id);
                        const price = getProductDisplayPrice(product);
                        const image = product.image || getCardImages(product, product.colors?.[0])?.[0]?.url || 'https://via.placeholder.com/200x250?text=No+Image';
                        return `
                            <div style="border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;background:white;transition:all 0.3s;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                                <div style="position:relative;height:200px;overflow:hidden;background:#f5f5f5;">
                                    <img src="${image}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.3s;">
                                    <button onclick="event.stopPropagation();${isInWishlist ? `wishlist.remove(${product.id})` : `wishlist.add(${product.id})`};this.closest('.wishlist-modal').remove();openWishlistModal();" style="position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;background:white;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.2);transition:all 0.3s;" title="${isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}">
                                        <i class="fas fa-heart" style="color:${isInWishlist ? '#e74c3c' : '#ccc'};font-size:18px;"></i>
                                    </button>
                                </div>
                                <div style="padding:12px;">
                                    <h4 style="margin:0 0 5px 0;color:#2d2d2d;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${product.name}</h4>
                                    <p style="margin:0 0 8px 0;color:#999;font-size:11px;text-transform:capitalize;">${product.category}</p>
                                    <p style="margin:0 0 10px 0;color:#d4a574;font-weight:700;font-size:13px;">${formatPrice(price.price)}</p>
                                    <div style="display:flex;gap:6px;">
                                        <button onclick="openProductModal(${product.id})" style="flex:1;background:#d4a574;color:white;border:none;padding:6px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:600;transition:all 0.3s;">
                                            View
                                        </button>
                                        <button onclick="cart.add(${JSON.stringify(product).replace(/"/g, '&quot;')}, 1, 'M', '${product.colors?.[0] || 'Black'}');event.stopPropagation();" style="flex:1;background:#000;color:white;border:none;padding:6px;border-radius:4px;cursor:pointer;font-size:11px;font-weight:600;transition:all 0.3s;">
                                            Cart
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
            <div style="border-top:2px solid #f0f0f0;padding-top:15px;display:flex;justify-content:flex-end;gap:10px;">
                <p style="margin:0;color:#666;font-size:13px;align-self:center;">
                    <strong>${wishlistIds.length}</strong> item${wishlistIds.length !== 1 ? 's' : ''} in wishlist
                </p>
                <button onclick="this.closest('.wishlist-modal').remove()" style="background:#000;color:white;border:none;padding:10px 24px;border-radius:6px;cursor:pointer;font-size:13px;font-weight:600;transition:all 0.3s;">
                    Done
                </button>
            </div>
        `;
    }
    
    content.classList.add('wishlist-modal-content');
    modal.appendChild(content);
    modal.classList.add('wishlist-modal');
    document.body.appendChild(modal);
    
    // Close on overlay click
    modal.onclick = (e) => { if(e.target === modal) modal.remove(); };
    
    // Add animations
    const style = document.createElement('style');
    style.textContent = '@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}';
    if (!document.querySelector('style[data-wishlist]')) {
        style.setAttribute('data-wishlist', '1');
        document.head.appendChild(style);
    }
}

// Navigation
function initializeNavigation() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navClose = document.querySelector('.nav-close');

    const closeNavMenu = () => {
        if (!navMenu) return;
        navMenu.classList.remove('active');
        document.body.classList.remove('nav-open');
        document.querySelectorAll('.mega-menu').forEach(menu => {
            menu.classList.remove('mobile-open');
            menu.classList.remove('active');
        });
    };

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            document.body.classList.toggle('nav-open', navMenu.classList.contains('active'));
        });

        // Close menu when clicking on a link
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (link.classList.contains('nav-link-dropdown')) return;
                closeNavMenu();
            });
        });
    }

    if (navClose) {
        navClose.addEventListener('click', closeNavMenu);
    }

    // Handle desktop and mobile dropdown menu
    const dropdownItems = document.querySelectorAll('.nav-item-dropdown');
    console.log('Found dropdown items:', dropdownItems.length);
    
    dropdownItems.forEach(item => {
        const link = item.querySelector('.nav-link-dropdown');
        const menu = item.querySelector('.mega-menu');
        
        console.log('Dropdown item:', { hasLink: !!link, hasMenu: !!menu });
        
        if (link && menu) {
            // Click handler for both desktop and mobile
            link.addEventListener('click', (e) => {
                console.log('Dropdown clicked, screen width:', window.innerWidth);
                e.preventDefault();
                e.stopPropagation();
                
                if (window.innerWidth <= 768) {
                    // Mobile: toggle mobile-open class
                    // Close all other menus
                    document.querySelectorAll('.mega-menu').forEach(m => {
                        if (m !== menu) {
                            m.classList.remove('mobile-open');
                        }
                    });
                    
                    // Toggle current menu
                    menu.classList.toggle('mobile-open');
                } else {
                    // Desktop: toggle active class for click support (in addition to hover)
                    console.log('Adding active class to mega-menu');
                    menu.classList.toggle('active');
                    
                    // Close other menus
                    document.querySelectorAll('.mega-menu').forEach(m => {
                        if (m !== menu) {
                            m.classList.remove('active');
                        }
                    });
                }
            });
        }
    });

    // Close dropdown when clicking elsewhere
    document.addEventListener('click', (e) => {
        const isDropdownClick = e.target.closest('.nav-item-dropdown');
        
        if (!isDropdownClick) {
            if (window.innerWidth <= 768) {
                document.querySelectorAll('.mega-menu').forEach(menu => {
                    menu.classList.remove('mobile-open');
                });
            } else {
                document.querySelectorAll('.mega-menu').forEach(menu => {
                    menu.classList.remove('active');
                });
            }
        }
    });

    // Highlight active page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-menu a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Load featured products
function loadFeaturedProducts() {
    const container = document.getElementById('featuredProducts');
    if (!container) return;

    const featuredProducts = productsDatabase.filter(p => p.featured).slice(0, 4);

    container.innerHTML = featuredProducts.map(product => buildProductCard(product)).join('');
    initProductCards(container);
}

// Initialize featured products on home page
if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
    document.addEventListener('DOMContentLoaded', loadFeaturedProducts);
}

// Open product detail modal
function openProductModal(productId, selectedColor) {
    const product = productsDatabase.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('productModal');
    if (!modal) return;

    const defaultColor = selectedColor || product.colors?.[0] || 'Default';
    
    // Current selections
    let currentColor = defaultColor;
    let currentSize = null;
    let currentPricing = getProductDisplayPrice(product, { color: currentColor, size: currentSize });
    let currentImageIndex = 0;
    let currentImages = [];

    // Set product name and category
    const nameEl = document.getElementById('modalProductName');
    const categoryEl = document.getElementById('modalProductCategory');
    const descEl = document.getElementById('modalProductDescription');
    
    if (nameEl) nameEl.textContent = product.name;
    if (categoryEl) categoryEl.textContent = product.category || 'KASHKHA';
    if (descEl) descEl.textContent = product.description || 'Premium quality product from KASHKHA collection.';

    // Set pricing
    const priceElement = document.getElementById('modalProductPrice');
    const originalPriceElement = document.getElementById('modalOriginalPrice');
    const saleBadge = document.getElementById('modalSaleBadge');

    function updatePricing() {
        currentPricing = getProductDisplayPrice(product, { color: currentColor, size: currentSize });
        if (!priceElement) return;

        if (currentPricing.onSale && currentPricing.salePrice) {
            priceElement.textContent = formatPrice(currentPricing.price);
            if (originalPriceElement) {
                originalPriceElement.textContent = formatPrice(currentPricing.originalPrice);
                originalPriceElement.style.display = 'inline';
            }
            if (saleBadge) {
                const discount = Math.round(((currentPricing.originalPrice - currentPricing.price) / currentPricing.originalPrice) * 100);
                saleBadge.textContent = `SAVE ${discount}%`;
                saleBadge.style.display = 'inline-block';
            }
        } else {
            priceElement.textContent = formatPrice(currentPricing.price);
            if (originalPriceElement) originalPriceElement.style.display = 'none';
            if (saleBadge) saleBadge.style.display = 'none';
        }
    }

    updatePricing();

    // Update images
    function updateImages(color) {
        currentImages = getCardImages(product, color);
        currentImageIndex = 0;
        const mainImage = document.getElementById('modalMainImage');
        if (mainImage && currentImages.length > 0) {
            mainImage.src = currentImages[0].url;
        }

        // Update thumbnails
        const thumbnails = document.getElementById('modalThumbnails');
        if (thumbnails) {
            thumbnails.innerHTML = currentImages.map((img, index) => `
                <div class="modal-thumbnail ${index === 0 ? 'active' : ''}" data-index="${index}">
                    <img src="${img.url}" alt="${product.name}">
                </div>
            `).join('');

            // Thumbnail click events
            thumbnails.querySelectorAll('.modal-thumbnail').forEach((thumb, index) => {
                thumb.onclick = () => {
                    currentImageIndex = index;
                    if (mainImage) mainImage.src = currentImages[index].url;
                    thumbnails.querySelectorAll('.modal-thumbnail').forEach(t => t.classList.remove('active'));
                    thumb.classList.add('active');
                };
            });
        }
    }

    updateImages(currentColor);

    // Image navigation
    const prevBtn = document.getElementById('modalPrevImage');
    const nextBtn = document.getElementById('modalNextImage');
    const mainImage = document.getElementById('modalMainImage');
    
    if (prevBtn) {
        prevBtn.onclick = () => {
            if (currentImages.length > 0) {
                currentImageIndex = (currentImageIndex - 1 + currentImages.length) % currentImages.length;
                if (mainImage) mainImage.src = currentImages[currentImageIndex].url;
                const thumbnails = document.querySelectorAll('.modal-thumbnail');
                thumbnails.forEach(t => t.classList.remove('active'));
                if (thumbnails[currentImageIndex]) thumbnails[currentImageIndex].classList.add('active');
            }
        };
    }

    if (nextBtn) {
        nextBtn.onclick = () => {
            if (currentImages.length > 0) {
                currentImageIndex = (currentImageIndex + 1) % currentImages.length;
                if (mainImage) mainImage.src = currentImages[currentImageIndex].url;
                const thumbnails = document.querySelectorAll('.modal-thumbnail');
                thumbnails.forEach(t => t.classList.remove('active'));
                if (thumbnails[currentImageIndex]) thumbnails[currentImageIndex].classList.add('active');
            }
        };
    }

    // Color swatches
    const colorSwatches = document.getElementById('modalColorSwatches');
    if (colorSwatches) {
        const colors = product.colors?.length ? product.colors : ['Default'];
        colorSwatches.innerHTML = colors.map(color => {
            const colorHex = getColorHex(color);
            return `<button class="color-swatch ${color === currentColor ? 'active' : ''}" 
                    data-color="${color}" 
                    title="${color}"
                    style="background-color: ${colorHex}; border: 2px solid ${colorHex === '#FFFFFF' ? '#ddd' : colorHex}">
                <span class="color-check"><i class="fas fa-check"></i></span>
            </button>`;
        }).join('');

        colorSwatches.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.onclick = () => {
                currentColor = swatch.dataset.color;
                colorSwatches.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
                swatch.classList.add('active');
                const colorNameEl = document.getElementById('selectedColorName');
                if (colorNameEl) colorNameEl.textContent = currentColor;
                updateImages(currentColor);
                renderSizeButtons();
                updateStock();
                updatePricing();
            };
        });
    }

    // Size buttons
    const sizeButtons = document.getElementById('modalSizeButtons');
    
    function renderSizeButtons() {
        if (!sizeButtons) return;
        const sizes = product.sizes?.length ? product.sizes : ['One Size'];
        
        sizeButtons.innerHTML = sizes.map(size => {
            const stock = getStock(product, size, currentColor);
            const isOutOfStock = stock === null || stock <= 0;
            const isActive = size === currentSize ? 'active' : '';
            const classStr = `size-button ${isActive} ${isOutOfStock ? 'out-of-stock' : ''}`;
            return `
                <button class="${classStr}" data-size="${size}" ${isOutOfStock ? 'disabled' : ''}>${size}</button>
            `;
        }).join('');

        sizeButtons.querySelectorAll('.size-button:not(.out-of-stock)').forEach(btn => {
            btn.onclick = () => {
                currentSize = btn.dataset.size;
                renderSizeButtons();
                updateStock();
                updatePricing();
            };
        });
    }
    
    renderSizeButtons();
    updateStock();
    updatePricing();

    // Quantity controls
    const quantityInput = document.getElementById('modalProductQuantity');
    if (quantityInput) {
        quantityInput.value = 1;

        const decreaseBtn = document.getElementById('decreaseQty');
        const increaseBtn = document.getElementById('increaseQty');

        if (decreaseBtn) {
            decreaseBtn.onclick = () => {
                const val = parseInt(quantityInput.value);
                if (val > 1) quantityInput.value = val - 1;
            };
        }

        if (increaseBtn) {
            increaseBtn.onclick = () => {
                const val = parseInt(quantityInput.value);
                const maxStock = getStock(product, currentSize, currentColor);
                if (maxStock === null || val < maxStock) {
                    quantityInput.value = val + 1;
                }
            };
        }
    }

    // Update stock info
    function updateStock() {
        const stockInfo = document.getElementById('modalStockInfo');
        const addBtn = document.getElementById('addToCartBtn');
        
        if (stockInfo) {
            if (currentSize && currentColor) {
                const stock = getStock(product, currentSize, currentColor);
                if (stock !== null) {
                    if (stock > 10) {
                        stockInfo.innerHTML = '<span class="stock-available"><i class="fas fa-check-circle"></i> In Stock</span>';
                    } else if (stock > 0) {
                        stockInfo.innerHTML = `<span class="stock-low"><i class="fas fa-exclamation-circle"></i> Only ${stock} left</span>`;
                    } else {
                        stockInfo.innerHTML = '<span class="stock-out"><i class="fas fa-times-circle"></i> Out of Stock</span>';
                    }
                } else {
                    stockInfo.innerHTML = '<span class="stock-out"><i class="fas fa-times-circle"></i> Not Available</span>';
                }
                
                // Disable add button if out of stock
                if (addBtn) {
                    const isOutOfStock = stock === null || stock <= 0;
                    addBtn.disabled = isOutOfStock;
                    addBtn.style.opacity = isOutOfStock ? '0.5' : '1';
                    addBtn.style.cursor = isOutOfStock ? 'not-allowed' : 'pointer';
                }
            } else {
                stockInfo.innerHTML = '<span class="stock-info-hint">Select color and size</span>';
                if (addBtn) {
                    addBtn.disabled = true;
                    addBtn.style.opacity = '0.5';
                    addBtn.style.cursor = 'not-allowed';
                }
            }
        }
    }

    // Expandable sections
    modal.querySelectorAll('.modal-detail-header').forEach(header => {
        header.onclick = () => {
            const section = header.closest('.modal-detail-section');
            if (section) section.classList.toggle('active');
        };
    });

    // Add to cart
    const addBtn = document.getElementById('addToCartBtn');
    if (addBtn) {
        addBtn.onclick = () => {
            if (!currentSize) {
                alert('Please select a size');
                return;
            }

            const stock = getStock(product, currentSize, currentColor);
            if (stock === null || stock <= 0) {
                alert('This size and color combination is out of stock');
                return;
            }

            const quantity = parseInt(quantityInput?.value || 1);
            
            
            if (stock !== null && quantity > stock) {
                alert(`Sorry, only ${stock} items available in stock`);
                return;
            }

            const image = currentImages[0]?.url || product.image;
            cart.add(product, quantity, currentSize, currentColor, { price: currentPricing.price, image });
            modal.style.display = 'none';
        };
    }

    // Close modal handlers
    const closeModal = () => {
        modal.style.display = 'none';
    };

    // Close button
    const closeBtn = modal.querySelector('.close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    // Click outside modal content
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // ESC key
    const handleEsc = (e) => {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            closeModal();
        }
    };
    document.addEventListener('keydown', handleEsc);

    modal.style.display = 'block';
}

// Helper function to get color hex code
function getColorHex(colorName) {
    const colorMap = {
        'black': '#000000',
        'white': '#FFFFFF',
        'navy': '#000080',
        'blue': '#0000FF',
        'red': '#FF0000',
        'pink': '#FFC0CB',
        'green': '#008000',
        'yellow': '#FFFF00',
        'orange': '#FFA500',
        'purple': '#800080',
        'brown': '#8B4513',
        'gray': '#808080',
        'grey': '#808080',
        'beige': '#F5F5DC',
        'cream': '#FFFDD0',
        'default': '#E0E0E0'
    };
    return colorMap[colorName.toLowerCase()] || '#E0E0E0';
}

// Helper function to get stock for size/color combination
function getStock(product, size, color) {
    if (!product.stock) return null;
    
    // Check if stock is defined per color and size
    if (product.stock[color] && typeof product.stock[color] === 'object') {
        return product.stock[color][size] !== undefined ? product.stock[color][size] : null;
    }
    
    // Check if stock is defined per size only
    if (product.stock[size] !== undefined) {
        return product.stock[size];
    }
    
    // Check if stock is a simple number
    if (typeof product.stock === 'number') {
        return product.stock;
    }
    
    return null;
}

// FAQ functionality
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', () => {
                // Close other items
                faqItems.forEach(other => {
                    if (other !== item) {
                        other.classList.remove('active');
                    }
                });

                // Toggle current item
                item.classList.toggle('active');
            });
        }
    });
}

// Newsletter form
function initializeNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = form.querySelector('input[type="email"]').value;
            alert('Thank you for subscribing! We\'ll send updates to ' + email);
            form.reset();
        });
    }
}

// Contact form
function initializeContactForm() {
    const form = document.getElementById('contactForm');
    
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            try {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending...';
                
                const formData = new FormData(form);
                const data = Object.fromEntries(formData);
                
                // Get admin email from settings
                let adminEmail = 'info@kashkha.com'; // default
                if (window.firebaseService) {
                    try {
                        const settings = await window.firebaseService.getSettings();
                        if (settings && settings.storeEmail) {
                            adminEmail = settings.storeEmail;
                        }
                    } catch (error) {
                        console.log('Using default email');
                    }
                }
                
                // Prepare message data
                const messageData = {
                    ...data,
                    recipientEmail: adminEmail,
                    submittedAt: new Date().toISOString(),
                    userAgent: navigator.userAgent
                };
                
                // Save to Firestore
                if (window.firebaseService) {
                    await window.firebaseService.saveContactMessage(messageData);
                    console.log('Contact message saved to Firestore and will be sent to:', adminEmail);
                } else {
                    console.log('Contact message (Firebase unavailable):', messageData);
                }
                
                alert(`Thank you for reaching out! We will get back to you at ${data.email} soon.`);
                form.reset();
                
            } catch (error) {
                console.error('Failed to submit contact form:', error);
                alert('Sorry, there was an error sending your message. Please try again or email us directly.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }
}

// Add this for smooth animations on scroll
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'slideIn 0.6s ease forwards';
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.product-card, .category-card, .feature-card').forEach(el => {
    observer.observe(el);
});

// =====================
// AD SWIPER FUNCTIONALITY
// =====================

class AdSwiper {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.wrapper = this.container.querySelector('.swiper-wrapper');
        this.pagination = this.container.querySelector('.swiper-pagination');
        this.prevBtn = this.container.querySelector('.swiper-button-prev');
        this.nextBtn = this.container.querySelector('.swiper-button-next');
        
        this.currentIndex = 0;
        this.autoPlayInterval = null;
        this.ads = [];
        
        this.init();
    }

    init() {
        this.loadAds();
        this.setupControls();
        this.startAutoPlay();
    }

    loadAds() {
        // Get ads from localStorage (already loaded in adsDatabase)
        const storedAds = adsDatabase;
        
        // Filter active ads for home page
        this.ads = storedAds.filter(ad => 
            ad.status === 'active' && 
            ad.location === 'home' &&
            new Date(ad.startDate) <= new Date() &&
            new Date(ad.endDate) >= new Date()
        );

        if (this.ads.length === 0) {
            // Add default ad if no ads available
            this.ads = [{
                id: 'default',
                title: 'Welcome to KASHKHA',
                content: '<h3>Discover Premium Fashion</h3><p>Shop our exclusive collection of premium clothing and accessories.</p>',
                link: 'products.html'
            }];
        }

        this.renderAds();
        this.renderPagination();
    }

    renderAds() {
        if (!this.wrapper) return;

        this.wrapper.innerHTML = this.ads.map(ad => `
            <div class="swiper-slide">
                ${ad.content}
                ${ad.link ? `<a href="${ad.link}" class="btn btn-primary">Shop Now</a>` : ''}
            </div>
        `).join('');
    }

    renderPagination() {
        if (!this.pagination) return;

        this.pagination.innerHTML = this.ads.map((_, index) => `
            <span class="swiper-pagination-bullet ${index === 0 ? 'active' : ''}" data-index="${index}"></span>
        `).join('');

        // Add click events to pagination bullets
        this.pagination.querySelectorAll('.swiper-pagination-bullet').forEach(bullet => {
            bullet.addEventListener('click', () => {
                this.goToSlide(parseInt(bullet.dataset.index));
            });
        });
    }

    setupControls() {
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prev());
        }

        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.next());
        }

        // Touch/swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        this.container.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        this.container.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe();
        });

        const handleSwipe = () => {
            if (touchEndX < touchStartX - 50) {
                this.next();
            }
            if (touchEndX > touchStartX + 50) {
                this.prev();
            }
        };

        this.container.addEventListener('touchend', handleSwipe);

        // Pause autoplay on hover
        this.container.addEventListener('mouseenter', () => this.stopAutoPlay());
        this.container.addEventListener('mouseleave', () => this.startAutoPlay());
    }

    goToSlide(index) {
        this.currentIndex = index;
        this.updateSlider();
    }

    next() {
        this.currentIndex = (this.currentIndex + 1) % this.ads.length;
        this.updateSlider();
    }

    prev() {
        this.currentIndex = (this.currentIndex - 1 + this.ads.length) % this.ads.length;
        this.updateSlider();
    }

    updateSlider() {
        if (!this.wrapper) return;

        const offset = -this.currentIndex * 100;
        this.wrapper.style.transform = `translateX(${offset}%)`;

        // Update pagination
        if (this.pagination) {
            this.pagination.querySelectorAll('.swiper-pagination-bullet').forEach((bullet, index) => {
                bullet.classList.toggle('active', index === this.currentIndex);
            });
        }

        // Reset autoplay
        this.stopAutoPlay();
        this.startAutoPlay();
    }

    startAutoPlay() {
        this.stopAutoPlay();
        if (this.ads.length > 1) {
            this.autoPlayInterval = setInterval(() => {
                this.next();
            }, 5000); // Change slide every 5 seconds
        }
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }

    refresh() {
        this.loadAds();
        this.currentIndex = 0;
        this.updateSlider();
    }
}

// Initialize Ad Swiper on home page
if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
    document.addEventListener('DOMContentLoaded', () => {
        window.adSwiper = new AdSwiper('secondaryAdBanner');
    });
}

// =====================
// SCROLL ANIMATIONS
// =====================

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const animateOnScroll = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Add animation to elements when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    // Animate product cards
    document.querySelectorAll('.product-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `all 0.6s ease ${index * 0.1}s`;
        animateOnScroll.observe(card);
    });

    // Animate section headers
    document.querySelectorAll('.section-header, .page-header').forEach(header => {
        header.style.opacity = '0';
        header.style.transform = 'translateY(20px)';
        header.style.transition = 'all 0.8s ease';
        animateOnScroll.observe(header);
    });

    // Animate feature cards
    document.querySelectorAll('.feature-card, .contact-card, .team-member').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `all 0.6s ease ${index * 0.15}s`;
        animateOnScroll.observe(card);
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href !== 'javascript:void(0)') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Add parallax effect to hero sections
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                const parallaxElements = document.querySelectorAll('.hero-banners, .impact-section');
                
                parallaxElements.forEach(element => {
                    if (element) {
                        const speed = 0.5;
                        element.style.transform = `translateY(${scrolled * speed}px)`;
                    }
                });
                
                ticking = false;
            });
            ticking = true;
        }
    });
});
