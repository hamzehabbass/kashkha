// =====================
// KASHKHA - Shop Page JavaScript
// =====================

// Product filtering and sorting
class ProductShop {
    constructor() {
        this.allProducts = [];
        this.filteredProducts = [];
        this.currentFilters = {
            categories: [],
            maxPrice: 500,
            sizes: [],
            colors: [],
            types: []
        };
        this.sortBy = 'newest';
        this.loadProductsAndInit();
    }

    async loadProductsAndInit() {
        await this.getProducts();
        this.filteredProducts = [...this.allProducts];
        this.init();
    }

    async getProducts() {
        try {
            if (window.productsLoaded) {
                await window.productsLoaded;
            }

            if (window.productsDatabase && window.productsDatabase.length) {
                this.allProducts = window.productsDatabase;
                return;
            }

            if (window.firebaseService) {
                const products = await window.firebaseService.getProducts();
                this.allProducts = (products || []).map(p => (window.normalizeProduct ? window.normalizeProduct(p) : p));
                window.productsDatabase = this.allProducts;
                return;
            }

            this.allProducts = window.productsDatabase || [];
        } catch (error) {
            console.error('Error loading products:', error);
            this.allProducts = window.productsDatabase || [];
        }
    }

    init() {
        this.setupEventListeners();
        this.buildTypeFilters();
        this.renderProducts();

        window.addEventListener('storeChanged', () => {
            this.renderProducts();
        });
    }

    setupEventListeners() {
        // Category filters
        document.querySelectorAll('.category-filter').forEach(checkbox => {
            checkbox.addEventListener('change', () => this.applyFilters());
        });

        // Price filter
        const priceFilter = document.querySelector('.price-filter');
        if (priceFilter) {
            priceFilter.addEventListener('input', (e) => {
                document.getElementById('priceValue').textContent = e.target.value;
                this.currentFilters.maxPrice = parseInt(e.target.value);
                this.applyFilters();
            });
        }

        // Size filters
        document.querySelectorAll('.size-filter').forEach(checkbox => {
            checkbox.addEventListener('change', () => this.applyFilters());
        });

        // Color filters
        document.querySelectorAll('.color-filter').forEach(checkbox => {
            checkbox.addEventListener('change', () => this.applyFilters());
        });

        // Reset filters
        const resetBtn = document.getElementById('resetFilters');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetFilters());
        }

        // Sort select
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortBy = e.target.value;
                this.renderProducts();
            });
        }
    }

    applyFilters() {
        // Get selected categories
        this.currentFilters.categories = Array.from(
            document.querySelectorAll('.category-filter:checked')
        ).map(cb => cb.value);

        this.buildTypeFilters();

        // Get selected types
        this.currentFilters.types = Array.from(
            document.querySelectorAll('.type-filter:checked')
        ).map(cb => cb.value);

        // Get selected sizes
        this.currentFilters.sizes = Array.from(
            document.querySelectorAll('.size-filter:checked')
        ).map(cb => cb.value);

        // Get selected colors
        this.currentFilters.colors = Array.from(
            document.querySelectorAll('.color-filter:checked')
        ).map(cb => cb.value);

        // Apply filters
        this.filteredProducts = this.allProducts.filter(product => {
            // Category filter
            if (this.currentFilters.categories.length > 0 &&
                !this.currentFilters.categories.includes(product.category)) {
                return false;
            }

            // Price filter
            const pricing = getProductDisplayPrice(product);
            if (pricing.basePrice > this.currentFilters.maxPrice) {
                return false;
            }

            // Size filter
            if (this.currentFilters.sizes.length > 0) {
                const hasSizes = product.sizes.some(size =>
                    this.currentFilters.sizes.includes(size)
                );
                if (!hasSizes) return false;
            }

            // Color filter
            if (this.currentFilters.colors.length > 0) {
                const hasColors = product.colors.some(color =>
                    this.currentFilters.colors.includes(color)
                );
                if (!hasColors) return false;
            }

            // Type filter
            if (this.currentFilters.types.length > 0) {
                if (!product.type || !this.currentFilters.types.includes(product.type)) {
                    return false;
                }
            }

            return true;
        });

        this.renderProducts();
    }

    sortProducts() {
        switch (this.sortBy) {
            case 'price-low':
                this.filteredProducts.sort((a, b) => getProductDisplayPrice(a).basePrice - getProductDisplayPrice(b).basePrice);
                break;
            case 'price-high':
                this.filteredProducts.sort((a, b) => getProductDisplayPrice(b).basePrice - getProductDisplayPrice(a).basePrice);
                break;
            case 'popular':
                this.filteredProducts.sort((a, b) => b.rating - a.rating);
                break;
            case 'newest':
            default:
                // Keep original order (newest first)
                this.filteredProducts.sort((a, b) => b.id - a.id);
        }
    }

    renderProducts() {
        this.sortProducts();

        const container = document.getElementById('productsGrid');
        const noProductsEl = document.getElementById('noProducts');
        const productCountEl = document.getElementById('productCount');

        if (this.filteredProducts.length === 0) {
            if (container) container.innerHTML = '';
            if (noProductsEl) noProductsEl.style.display = 'block';
            if (productCountEl) productCountEl.textContent = 'No products found';
            return;
        }

        if (noProductsEl) noProductsEl.style.display = 'none';
        if (productCountEl) {
            productCountEl.textContent = `Showing ${this.filteredProducts.length} products`;
        }

        if (container) {
            container.innerHTML = this.filteredProducts.map(product => buildProductCard(product)).join('');
            initProductCards(container);
        }
    }

    resetFilters() {
        // Uncheck all checkboxes
        document.querySelectorAll('.category-filter, .size-filter, .color-filter').forEach(
            cb => cb.checked = false
        );

        // Reset price slider
        const priceFilter = document.querySelector('.price-filter');
        if (priceFilter) {
            priceFilter.value = 500;
            document.getElementById('priceValue').textContent = '500';
        }

        // Reset filters object
        this.currentFilters = {
            categories: [],
            maxPrice: 500,
            sizes: [],
            colors: [],
            types: []
        };

        this.buildTypeFilters();

        // Re-render products
        this.filteredProducts = [...this.allProducts];
        this.renderProducts();
    }

    buildTypeFilters() {
        const container = document.getElementById('typeFilterOptions');
        if (!container) return;

        const selectedCategories = this.currentFilters.categories;
        const types = new Set();

        this.allProducts.forEach(product => {
            if (selectedCategories.length > 0 && !selectedCategories.includes(product.category)) {
                return;
            }
            if (product.type) {
                types.add(product.type);
            }
        });

        const sortedTypes = Array.from(types).sort();
        const selectedTypes = new Set(this.currentFilters.types);

        container.innerHTML = sortedTypes.map(type => `
            <label><input type="checkbox" class="type-filter" value="${type}"> ${type}</label>
        `).join('');

        container.querySelectorAll('.type-filter').forEach(checkbox => {
            checkbox.checked = selectedTypes.has(checkbox.value);
            checkbox.addEventListener('change', () => this.applyFilters());
        });

        this.currentFilters.types = this.currentFilters.types.filter(type => types.has(type));
        document.getElementById('typeFilterGroup')?.classList.toggle('hidden', sortedTypes.length === 0);
    }
}

// Initialize shop when page loads
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('productsGrid')) {
        new ProductShop();
    }
});
