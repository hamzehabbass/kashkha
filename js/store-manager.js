// =====================
// KASHKHA - Store Manager
// Handles multi-store functionality and geo-location
// =====================

class StoreManager {
    constructor() {
        this.stores = [
            {
                name: 'Lebanon',
                currency: 'USD',
                symbol: '$',
                countryCode: 'LB',
                locale: 'en-US'
            },
            {
                name: 'Ghana',
                currency: 'GHS',
                symbol: 'GH₵',
                countryCode: 'GH',
                locale: 'en-GH'
            }
        ];
        this.currentStore = null;
        this.modalId = 'storeSelectModal';
        this.init();
    }

    init() {
        // Check if store is already selected in localStorage
        const savedStore = localStorage.getItem('selectedStore');
        if (savedStore) {
            this.currentStore = JSON.parse(savedStore);
            this.applyStoreSettings();
        } else {
            // Auto-detect on first visit
            const detected = this.detectFromLocale();
            if (detected) {
                this.setStore(detected.name);
            } else {
                this.detectLocation();
            }
        }

        this.bindStoreButton();
    }

    async detectLocation() {
        try {
            // Try to get user's location using IP geolocation API
            const response = await fetch('https://ipapi.co/json/');
            const data = await response.json();
            
            const countryCode = data.country_code;
            
            // Find matching store
            let detectedStore = this.stores.find(store => store.countryCode === countryCode);
            
            // Default to Lebanon if country not found
            if (!detectedStore) {
                detectedStore = this.stores[0]; // Lebanon as default
            }
            
            this.setStore(detectedStore.name);
        } catch (error) {
            console.log('Location detection failed, using default store');
            // Default to Lebanon and ask user
            this.setStore('Lebanon');
            this.showStorePicker(true);
        }
    }

    detectFromLocale() {
        const locale = (navigator.language || '').toLowerCase();
        const timeZone = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();

        if (locale.includes('gh') || timeZone.includes('accra')) {
            return this.stores.find(store => store.name === 'Ghana');
        }
        if (locale.includes('lb') || timeZone.includes('beirut')) {
            return this.stores.find(store => store.name === 'Lebanon');
        }

        return null;
    }

    setStore(storeName) {
        const store = this.stores.find(s => s.name === storeName);
        if (store) {
            this.currentStore = store;
            localStorage.setItem('selectedStore', JSON.stringify(store));
            this.applyStoreSettings();
            
            // Trigger custom event for other components to react
            window.dispatchEvent(new CustomEvent('storeChanged', { detail: store }));
        }
    }

    applyStoreSettings() {
        // Update store selector if exists
        const storeLabel = document.getElementById('storeSelectorLabel');
        const storeButton = document.getElementById('storeSelectorButton');
        if (storeLabel) {
            storeLabel.textContent = this.currentStore.name;
        }
        if (storeButton) {
            storeButton.setAttribute('data-store', this.currentStore.name);
        }

        // Update currency display throughout the page
        this.updateCurrencyDisplay();
    }

    updateCurrencyDisplay() {
        // Update all price elements
        document.querySelectorAll('[data-price]').forEach(element => {
            const basePrice = parseFloat(element.getAttribute('data-price'));
            element.textContent = this.formatPrice(basePrice);
        });
    }

    formatPrice(price, includeSymbol = true) {
        if (!this.currentStore) return price;
        
        const formatted = new Intl.NumberFormat(this.currentStore.locale, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
        
        return includeSymbol ? `${this.currentStore.symbol}${formatted}` : formatted;
    }

    getCurrentStore() {
        return this.currentStore || this.stores[0];
    }

    getProductStoreData(product) {
        const currentStore = this.getCurrentStore();
        return product.stores?.find(s => s.name === currentStore.name) || product.stores?.[0];
    }

    getAllStores() {
        return this.stores;
    }

    bindStoreButton() {
        const button = document.getElementById('storeSelectorButton');
        if (button) {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.showStorePicker(false);
            });
        }
    }

    showStorePicker(forceOpen) {
        const existingModal = document.getElementById(this.modalId);
        if (existingModal) {
            existingModal.classList.add('active');
            return;
        }

        const modal = document.createElement('div');
        modal.className = 'modal store-select-modal' + (forceOpen ? ' active' : '');
        modal.id = this.modalId;
        modal.innerHTML = `
            <div class="modal-content store-select-content">
                <button class="close-btn" type="button">&times;</button>
                <h2>Select Your Store</h2>
                <p class="store-select-subtitle">Choose your location to see the right prices and availability.</p>
                <div class="store-options">
                    ${this.stores.map(store => `
                        <button class="store-option" data-store="${store.name}">
                            <span class="store-name">${store.name}</span>
                            <span class="store-currency">${store.currency} ${store.symbol}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const closeBtn = modal.querySelector('.close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => modal.classList.remove('active'));
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });

        modal.querySelectorAll('.store-option').forEach(option => {
            option.addEventListener('click', () => {
                const storeName = option.getAttribute('data-store');
                this.setStore(storeName);
                modal.classList.remove('active');
            });
        });
    }

    // Initialize default products on first load
    initializeDefaultProducts() {
        const existingProducts = localStorage.getItem('kashkhaProducts');
        if (!existingProducts || JSON.parse(existingProducts).length === 0) {
            // Load default products
            fetch('./data/default-products.json')
                .then(response => response.json())
                .then(products => {
                    localStorage.setItem('kashkhaProducts', JSON.stringify(products));
                    console.log('Default products loaded successfully');
                    // Reload the page to show products
                    window.location.reload();
                })
                .catch(error => {
                    console.error('Error loading default products:', error);
                });
        }
    }
}

// Initialize store manager globally
const storeManager = window.storeManager = new StoreManager();

// Load default products on page load
window.addEventListener('DOMContentLoaded', () => {
    storeManager.initializeDefaultProducts();
});
