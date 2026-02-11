// =====================
// KASHKHA - Admin Dashboard JavaScript
// =====================

class AdminDashboard {
    constructor() {
        this.products = [];
        this.ads = [];
        this.reviews = [];
        this.orders = [];
        this.colorGroupCounter = 0;
        this.draggedItem = null;
        this.typeOptionsByCategory = {
            hijabs: ['Cotton', 'Micro', 'Lulua'],
            abayas: ['Navy Abaya With Flowers', 'Silk Abaya', 'Silk Flowery', 'Royal Abaya'],
            accessories: ['Underscarves', 'Magnets']
        };
        this.settings = {
            storeName: 'KASHKHA',
            storeLocation: 'Accra, Ghana',
            storeEmail: 'info@kashkha.com',
            storePhone: '+233 XXX XXX XXXX',
            storeDescription: 'Premium clothing boutique located in Accra, Ghana'
        };
        this.init();
    }

    init() {
        // Load data from localStorage
        this.loadFromLocalStorage();
        this.setupNavigation();
        this.setupModals();
        this.setupForms();
        this.setupFormTabs();
        // loadDashboard is called after products.json loads
    }

    loadFromLocalStorage() {
        const storedProducts = localStorage.getItem('kashkhaProducts');
        if (storedProducts) {
            this.products = JSON.parse(storedProducts).map(product => this.normalizeProduct(product));
            this.loadDashboard();
        } else {
            fetch('../data/products.json')
                .then(response => response.json())
                .then(jsonProducts => {
                    this.products = (jsonProducts || []).map(product => this.normalizeProduct(product));
                    this.loadDashboard();
                })
                .catch(error => {
                    console.error('Error loading products.json:', error);
                    this.products = [];
                    this.loadDashboard();
                });
        }
        
        // Load ads from localStorage or use sample data
        const storedAds = localStorage.getItem('kashkhaAds');
        this.ads = storedAds ? JSON.parse(storedAds) : adsDatabase;
        
        // Load orders from localStorage
        const storedOrders = localStorage.getItem('kashkhaOrders');
        this.orders = storedOrders ? JSON.parse(storedOrders) : [];
        
        // Load settings from localStorage
        const storedSettings = localStorage.getItem('kashkhaSettings');
        if (storedSettings) this.settings = JSON.parse(storedSettings);
    }

    saveToLocalStorage() {
        localStorage.setItem('kashkhaProducts', JSON.stringify(this.products));
        localStorage.setItem('kashkhaAds', JSON.stringify(this.ads));
        localStorage.setItem('kashkhaOrders', JSON.stringify(this.orders));
        localStorage.setItem('kashkhaSettings', JSON.stringify(this.settings));
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const pages = document.querySelectorAll('.page');
        const pageTitle = document.getElementById('pageTitle');
        const menuToggle = document.querySelector('.menu-toggle-admin');
        const sidebar = document.querySelector('.admin-sidebar');

        const switchPage = (pageName) => {
            // Remove active from all links
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Add active to clicked link
            const activeLink = document.querySelector(`[data-page="${pageName}"]`);
            if (activeLink) {
                activeLink.classList.add('active');
            }

            // Hide all pages
            pages.forEach(p => p.classList.remove('active'));
            
            // Show target page
            const targetPage = document.getElementById(pageName);
            if (targetPage) {
                targetPage.classList.add('active');
            }

            // Update page title
            const titles = {
                dashboard: 'Dashboard',
                products: 'Product Management',
                ads: 'Ads & Banners Management',
                reviews: 'Customer Reviews Management',
                orders: 'Orders',
                settings: 'Settings'
            };
            if (pageTitle) pageTitle.textContent = titles[pageName] || pageName;

            // Close sidebar on mobile
            if (window.innerWidth <= 768 && sidebar) {
                sidebar.classList.remove('active');
            }
        };

        // Attach click handlers to nav links
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageName = link.getAttribute('data-page');
                if (pageName) {
                    switchPage(pageName);
                }
            });
        });

        // Mobile menu toggle
        if (menuToggle) {
            menuToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                sidebar.classList.toggle('active');
            });
        }

        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (sidebar && window.innerWidth <= 768) {
                if (!e.target.closest('.admin-sidebar') && !e.target.closest('.menu-toggle-admin')) {
                    sidebar.classList.remove('active');
                }
            }
        });
    }

    setupModals() {
        // Product Modal
        const productModal = document.getElementById('productModal');
        const addProductBtn = document.getElementById('addProductBtn');
        const addFirstProduct = document.getElementById('addFirstProduct');
        const closeModalButtons = document.querySelectorAll('.close-modal');

        if (addProductBtn) {
            addProductBtn.addEventListener('click', () => this.openProductModal());
        }
        if (addFirstProduct) {
            addFirstProduct.addEventListener('click', (e) => {
                e.preventDefault();
                this.openProductModal();
            });
        }

        // Ad Modal
        const adModal = document.getElementById('adModal');
        const addAdBtn = document.getElementById('addAdBtn');
        const addFirstAd = document.getElementById('addFirstAd');

        if (addAdBtn) {
            addAdBtn.addEventListener('click', () => this.openAdModal());
        }
        if (addFirstAd) {
            addFirstAd.addEventListener('click', (e) => {
                e.preventDefault();
                this.openAdModal();
            });
        }

        // Review Modal
        const reviewModal = document.getElementById('reviewModal');
        const addReviewBtn = document.getElementById('addReviewBtn');
        const addFirstReview = document.getElementById('addFirstReview');

        if (addReviewBtn) {
            addReviewBtn.addEventListener('click', () => this.openReviewModal());
        }
        if (addFirstReview) {
            addFirstReview.addEventListener('click', (e) => {
                e.preventDefault();
                this.openReviewModal();
            });
        }

        // Close buttons
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal')?.classList.remove('active');
            });
        });

        closeModalButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.target.closest('.modal')?.classList.remove('active');
            });
        });

        // Close on background click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }

    setupFormTabs() {
        document.querySelectorAll('.modal-tabs').forEach(tabContainer => {
            const buttons = tabContainer.querySelectorAll('.tab-btn');
            buttons.forEach(button => {
                button.addEventListener('click', () => {
                    const tabName = button.getAttribute('data-tab');
                    this.activateFormTab(tabName);
                });
            });
        });
    }

    activateFormTab(tabName) {
        if (!tabName) return;
        document.querySelectorAll('.tab-btn').forEach(button => {
            button.classList.toggle('active', button.getAttribute('data-tab') === tabName);
        });
        document.querySelectorAll('.form-tab').forEach(section => {
            section.classList.toggle('active', section.getAttribute('data-tab') === tabName);
        });
    }

    setupForms() {
        // Product Form
        const productForm = document.getElementById('productForm');
        if (productForm) {
            productForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProduct();
            });
        }

        const categorySelect = document.getElementById('productCategory');
        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                this.updateTypeOptions(e.target.value, '');
            });
        }

        // Color group controls
        const addColorGroupBtn = document.getElementById('addColorGroupBtn');
        const addNoColorGroupBtn = document.getElementById('addNoColorGroupBtn');
        if (addColorGroupBtn) {
            addColorGroupBtn.addEventListener('click', () => this.addColorGroup());
        }
        if (addNoColorGroupBtn) {
            addNoColorGroupBtn.addEventListener('click', () => this.addColorGroup(true));
        }

        // Ad Form
        const adForm = document.getElementById('adForm');
        if (adForm) {
            adForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveAd();
            });
        }

        // Review Form
        const reviewForm = document.getElementById('reviewForm');
        if (reviewForm) {
            reviewForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveReview();
            });
        }

        // Settings Form
        const settingsForm = document.getElementById('storeSettingsForm');
        if (settingsForm) {
            settingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSettings();
            });
        }

        // Filters
        const productSearch = document.getElementById('productSearch');
        if (productSearch) {
            productSearch.addEventListener('input', () => this.loadProducts());
        }

        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.loadProducts());
        }

        const adStatusFilter = document.getElementById('adStatusFilter');
        if (adStatusFilter) {
            adStatusFilter.addEventListener('change', () => this.loadAds());
        }

        const orderStatusFilter = document.getElementById('orderStatusFilter');
        if (orderStatusFilter) {
            orderStatusFilter.addEventListener('change', () => this.loadOrders());
        }
    }

    loadDashboard() {
        document.getElementById('totalProducts').textContent = this.products.length;
        document.getElementById('totalOrders').textContent = this.orders.length;
        document.getElementById('totalAds').textContent = this.ads.filter(a => a.status === 'active').length;

        const totalRevenue = this.orders.reduce((sum, order) => sum + (order.total || 0), 0);
        document.getElementById('totalRevenue').textContent = '₵' + totalRevenue.toFixed(2);

        // Load recent activities
        const activitiesContainer = document.getElementById('recentActivities');
        if (activitiesContainer) {
            const recentActivities = [
                { time: 'Just now', message: 'Dashboard loaded' },
                { time: '5 minutes ago', message: `${this.products.length} products in inventory` },
                { time: '10 minutes ago', message: `${this.ads.length} ads configured` }
            ];

            activitiesContainer.innerHTML = recentActivities.map(activity => `
                <div class="activity-item">
                    <p class="time">${activity.time}</p>
                    <p class="message">${activity.message}</p>
                </div>
            `).join('');
        }

        this.loadProducts();
        this.loadAds();
        this.loadReviews();
        this.loadOrders();
        this.loadSettings();
    }

    loadProducts() {
        const search = document.getElementById('productSearch')?.value.toLowerCase() || '';
        const category = document.getElementById('categoryFilter')?.value || '';

        let filtered = this.products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(search);
            const matchesCategory = !category || product.category === category;
            return matchesSearch && matchesCategory;
        });

        const tbody = document.getElementById('productsTableBody');
        const noProducts = document.getElementById('noProducts');

        if (filtered.length === 0) {
            if (tbody) tbody.innerHTML = '';
            if (noProducts) noProducts.style.display = 'block';
            return;
        }

        if (noProducts) noProducts.style.display = 'none';

        if (tbody) {
            tbody.innerHTML = filtered.map(product => `
                <tr>
                    <td data-label="ID">#${product.id}</td>
                    <td data-label="Product">${product.name}</td>
                    <td data-label="Category">${this.getCategoryLabel(product.category)}</td>
                    <td data-label="Prices">
                        <div class="price-stack">
                            <span>LB: ${this.formatStorePrice(this.getStorePrice(product, 'Lebanon'), 'Lebanon')}</span>
                            <span>GH: ${this.formatStorePrice(this.getStorePrice(product, 'Ghana'), 'Ghana')}</span>
                        </div>
                    </td>
                    <td data-label="Stock">${product.stock}</td>
                    <td data-label="Status"><span class="status-badge ${product.stock > 0 ? 'status-active' : 'status-inactive'}">${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span></td>
                    <td data-label="Actions" class="actions-cell">
                        <button class="btn btn-edit" onclick="admin.editProduct(${product.id})">Edit</button>
                        <button class="btn btn-delete" onclick="admin.deleteProduct(${product.id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
    }

    loadAds() {
        const status = document.getElementById('adStatusFilter')?.value || '';

        let filtered = this.ads;
        if (status) {
            filtered = this.ads.filter(ad => ad.status === status);
        }

        const tbody = document.getElementById('adsTableBody');
        const noAds = document.getElementById('noAds');

        if (filtered.length === 0) {
            if (tbody) tbody.innerHTML = '';
            if (noAds) noAds.style.display = 'block';
            return;
        }

        if (noAds) noAds.style.display = 'none';

        if (tbody) {
            tbody.innerHTML = filtered.map(ad => `
                <tr>
                    <td data-label="ID">#${ad.id}</td>
                    <td data-label="Title">${ad.title}</td>
                    <td data-label="Location">${this.getLocationLabel(ad.location)}</td>
                    <td data-label="Status"><span class="status-badge ${ad.status === 'active' ? 'status-active' : 'status-inactive'}">${ad.status}</span></td>
                    <td data-label="Type">${ad.type}</td>
                    <td data-label="Expires">${ad.endDate || 'No expiry'}</td>
                    <td data-label="Actions" class="actions-cell">
                        <button class="btn btn-edit" onclick="admin.editAd(${ad.id})">Edit</button>
                        <button class="btn btn-delete" onclick="admin.deleteAd(${ad.id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
    }

    loadOrders() {
        const status = document.getElementById('orderStatusFilter')?.value || '';

        let filtered = this.orders;
        if (status) {
            filtered = this.orders.filter(order => order.status === status);
        }

        const tbody = document.getElementById('ordersTableBody');
        const noOrders = document.getElementById('noOrders');

        if (filtered.length === 0) {
            if (tbody) tbody.innerHTML = '';
            if (noOrders) noOrders.style.display = 'block';
            return;
        }

        if (noOrders) noOrders.style.display = 'none';

        if (tbody) {
            tbody.innerHTML = filtered.map(order => `
                <tr>
                    <td data-label="ID">#${order.id}</td>
                    <td data-label="Customer">${order.customerName || 'N/A'}</td>
                    <td data-label="Total">₵${order.total?.toFixed(2) || '0.00'}</td>
                    <td data-label="Status"><span class="status-badge status-${order.status}">${order.status}</span></td>
                    <td data-label="Date">${order.date || new Date().toLocaleDateString()}</td>
                    <td data-label="Actions" class="actions-cell">
                        <button class="btn btn-view" onclick="admin.viewOrder(${order.id})">View</button>
                    </td>
                </tr>
            `).join('');
        }
    }

    loadSettings() {
        document.getElementById('storeName').value = this.settings.storeName;
        document.getElementById('storeLocation').value = this.settings.storeLocation;
        document.getElementById('storeEmail').value = this.settings.storeEmail;
        document.getElementById('storePhone').value = this.settings.storePhone;
        document.getElementById('storeDescription').value = this.settings.storeDescription;
    }

    openProductModal(productId = null) {
        const modal = document.getElementById('productModal');
        const form = document.getElementById('productForm');
        const colorGroups = document.getElementById('colorGroups');

        this.activateFormTab('basics');

        if (productId) {
            const product = this.products.find(p => p.id === productId);
            if (product) {
                document.getElementById('productId').value = product.id;
                document.getElementById('productName').value = product.name;
                document.getElementById('productCategory').value = product.category;
                this.updateTypeOptions(product.category, product.type || '');
                document.getElementById('productType').value = product.type || '';
                document.getElementById('productStock').value = product.stock;
                document.getElementById('productDescription').value = product.description;
                document.getElementById('productSizes').value = (product.sizes || []).join(', ');
                document.getElementById('productFeatured').checked = !!product.featured;
                document.getElementById('productNew').checked = !!product.new;

                document.getElementById('priceLebanon').value = this.getStorePrice(product, 'Lebanon');
                document.getElementById('priceGhana').value = this.getStorePrice(product, 'Ghana');
                document.getElementById('saleLebanonPercent').value = this.getStoreSalePercent(product, 'Lebanon');
                document.getElementById('saleLebanonEnabled').checked = this.getStoreSaleEnabled(product, 'Lebanon');
                document.getElementById('saleGhanaPercent').value = this.getStoreSalePercent(product, 'Ghana');
                document.getElementById('saleGhanaEnabled').checked = this.getStoreSaleEnabled(product, 'Ghana');

                if (colorGroups) {
                    colorGroups.innerHTML = '';
                    this.colorGroupCounter = 0;
                    const groups = product.colorImages && product.colorImages.length > 0
                        ? product.colorImages
                        : [{ color: 'Default', images: [] }];
                    groups.forEach(group => this.addColorGroup(!group.color || group.color === 'Default', group));
                }
            }
        } else {
            form.reset();
            document.getElementById('productId').value = '';
            this.updateTypeOptions('', '');
            if (colorGroups) {
                colorGroups.innerHTML = '';
                this.colorGroupCounter = 0;
                this.addColorGroup(true, { color: 'Default', images: [] });
            }
            document.getElementById('saleLebanonPercent').value = '';
            document.getElementById('saleLebanonEnabled').checked = false;
            document.getElementById('saleGhanaPercent').value = '';
            document.getElementById('saleGhanaEnabled').checked = false;
            document.getElementById('productNew').checked = false;
        }

        modal.classList.add('active');
    }

    normalizeProduct(product) {
        const normalized = { ...product };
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
            const enabled = store.saleEnabled || store.salePercent > 0;
            store.saleEnabled = !!enabled;
            if (enabled) {
                store.salePrice = this.calculateSalePrice(store.price, store.salePercent);
            } else {
                store.salePrice = null;
            }
        });

        const colorImages = Array.isArray(normalized.colorImages) && normalized.colorImages.length > 0
            ? normalized.colorImages
            : this.buildColorGroupsFromLegacy(normalized);

        const primaryImage = this.getPrimaryImage(colorImages) || normalized.image || '';
        const colors = this.getColorsFromGroups(colorImages, normalized.colors || []);

        return {
            ...normalized,
            stores,
            colorImages,
            colors,
            image: primaryImage,
            type: normalized.type || '',
            sizes: Array.isArray(normalized.sizes) ? normalized.sizes : [],
            stock: Number(normalized.stock || 0),
            description: normalized.description || '',
            featured: !!normalized.featured,
            new: !!normalized.new
        };
    }

    updateTypeOptions(category, selectedType) {
        const select = document.getElementById('productType');
        if (!select) return;

        const options = this.typeOptionsByCategory[category] || [];
        select.innerHTML = '<option value="">Select Type</option>' +
            options.map(type => `<option value="${type}">${type}</option>`).join('');

        if (selectedType && options.includes(selectedType)) {
            select.value = selectedType;
        } else {
            select.value = '';
        }
    }

    buildColorGroupsFromLegacy(product) {
        const legacyImages = [];
        if (product.image) {
            legacyImages.push({
                url: product.image,
                showInCard: true,
                showInGallery: true,
                isPrimary: true
            });
        }

        return [
            {
                color: 'Default',
                images: legacyImages
            }
        ];
    }

    getColorsFromGroups(groups, fallbackColors) {
        const colors = groups
            .map(group => group.color)
            .filter(color => color && color !== 'Default');
        if (colors.length > 0) return colors;
        return Array.isArray(fallbackColors) ? fallbackColors : [];
    }

    getPrimaryImage(groups) {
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

    getStorePrice(product, storeName) {
        const store = (product.stores || []).find(s => s.name === storeName);
        if (store && Number.isFinite(Number(store.price))) return Number(store.price);
        return Number(product.price || 0);
    }

    getStoreSalePercent(product, storeName) {
        const store = (product.stores || []).find(s => s.name === storeName);
        if (store && Number.isFinite(Number(store.salePercent))) return Number(store.salePercent);
        return 0;
    }

    getStoreSaleEnabled(product, storeName) {
        const store = (product.stores || []).find(s => s.name === storeName);
        if (!store) return false;
        return !!(store.saleEnabled || store.salePercent > 0);
    }

    formatStorePrice(price, storeName) {
        const value = Number(price || 0).toFixed(2);
        return storeName === 'Ghana' ? `GH₵${value}` : `$${value}`;
    }

    calculateSalePrice(price, percent) {
        const numericPrice = Number(price || 0);
        const numericPercent = Math.min(Math.max(Number(percent || 0), 0), 90);
        if (!numericPrice || numericPercent <= 0) return null;
        return Number((numericPrice * (1 - numericPercent / 100)).toFixed(2));
    }

    addColorGroup(isNoColor = false, groupData = null) {
        const container = document.getElementById('colorGroups');
        if (!container) return;

        const groupId = `color-group-${this.colorGroupCounter++}`;
        const group = document.createElement('div');
        group.className = 'color-group';
        group.dataset.groupId = groupId;

        const defaultColor = isNoColor ? 'Default' : '';
        const colorValue = groupData?.color || defaultColor;

        group.innerHTML = `
            <div class="color-group-header">
                <div class="group-row group-row-main">
                    <input type="text" class="color-name" placeholder="Color name" value="${colorValue}">
                    <div class="group-meta">
                        <span class="group-count">0 images</span>
                        <button type="button" class="btn btn-secondary btn-small toggle-group">Collapse</button>
                    </div>
                </div>
                <div class="group-row group-row-actions">
                    <div class="group-actions">
                        <button type="button" class="btn btn-secondary btn-small select-card">Card: All</button>
                        <button type="button" class="btn btn-secondary btn-small select-gallery">Gallery: All</button>
                    </div>
                    <button type="button" class="btn btn-delete btn-small remove-group">Remove Group</button>
                </div>
                <div class="group-row group-row-add">
                    <input type="url" class="color-image-url" placeholder="Paste image URL">
                    <button type="button" class="btn btn-secondary btn-small add-image-url">Add Image</button>
                    <label class="btn btn-secondary btn-small">
                        Upload
                        <input type="file" class="color-image-file" accept="image/*" multiple hidden>
                    </label>
                </div>
            </div>
            <div class="color-image-list"></div>
        `;

        const colorInput = group.querySelector('.color-name');
        if (isNoColor) {
            colorInput.value = 'Default';
            colorInput.setAttribute('readonly', 'readonly');
        }

        const list = group.querySelector('.color-image-list');
        const addUrlBtn = group.querySelector('.add-image-url');
        const urlInput = group.querySelector('.color-image-url');
        const fileInput = group.querySelector('.color-image-file');
        const removeBtn = group.querySelector('.remove-group');
        const toggleBtn = group.querySelector('.toggle-group');
        const selectCardBtn = group.querySelector('.select-card');
        const selectGalleryBtn = group.querySelector('.select-gallery');

        addUrlBtn.addEventListener('click', () => {
            const url = urlInput.value.trim();
            if (!url) return;
            this.addImageToGroup(list, {
                url,
                showInCard: true,
                showInGallery: true,
                isPrimary: list.children.length === 0
            });
            urlInput.value = '';
            this.updateGroupCount(group);
        });

        fileInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files || []);
            files.forEach(file => {
                const reader = new FileReader();
                reader.onload = (event) => {
                    this.addImageToGroup(list, {
                        url: event.target.result,
                        showInCard: true,
                        showInGallery: true,
                        isPrimary: list.children.length === 0
                    });
                    this.updateGroupCount(group);
                };
                reader.readAsDataURL(file);
            });
            fileInput.value = '';
        });

        removeBtn.addEventListener('click', () => {
            group.remove();
        });

        toggleBtn.addEventListener('click', () => {
            group.classList.toggle('collapsed');
            toggleBtn.textContent = group.classList.contains('collapsed') ? 'Expand' : 'Collapse';
        });

        selectCardBtn.addEventListener('click', () => {
            const checkboxes = group.querySelectorAll('.flag-card');
            const allChecked = Array.from(checkboxes).every(cb => cb.checked);
            checkboxes.forEach(cb => {
                cb.checked = !allChecked;
            });
        });

        selectGalleryBtn.addEventListener('click', () => {
            const checkboxes = group.querySelectorAll('.flag-gallery');
            const allChecked = Array.from(checkboxes).every(cb => cb.checked);
            checkboxes.forEach(cb => {
                cb.checked = !allChecked;
            });
        });

        container.appendChild(group);

        this.setupImageDrag(list);

        if (groupData?.images?.length) {
            groupData.images.forEach(img => this.addImageToGroup(list, img));
        }
        this.updateGroupCount(group);
    }

    addImageToGroup(list, image) {
        const item = document.createElement('div');
        item.className = 'color-image-item';
        item.setAttribute('draggable', 'true');
        item.innerHTML = `
            <div class="image-meta">
                <span class="drag-handle" title="Drag to reorder">⋮⋮</span>
                <div class="image-badges"></div>
            </div>
            <img src="${image.url}" alt="Product image">
            <button type="button" class="color-image-remove">&times;</button>
            <div class="image-flags">
                <label><input type="checkbox" class="flag-card" ${image.showInCard ? 'checked' : ''}> Card</label>
                <label><input type="checkbox" class="flag-gallery" ${image.showInGallery ? 'checked' : ''}> Gallery</label>
                <label><input type="radio" name="primary-${list.closest('.color-group')?.dataset.groupId}" class="flag-primary" ${image.isPrimary ? 'checked' : ''}> Primary</label>
            </div>
        `;

        item.querySelector('.color-image-remove').addEventListener('click', () => {
            const group = list.closest('.color-group');
            item.remove();
            this.updateGroupCount(group);
        });

        item.querySelectorAll('.flag-card, .flag-gallery, .flag-primary').forEach(input => {
            input.addEventListener('change', () => {
                this.updateImageBadges(item);
            });
        });

        item.addEventListener('dragstart', (event) => {
            this.draggedItem = item;
            item.classList.add('dragging');
            event.dataTransfer.effectAllowed = 'move';
        });

        item.addEventListener('dragend', () => {
            item.classList.remove('dragging');
            this.draggedItem = null;
        });

        list.appendChild(item);
        this.updateImageBadges(item);
    }

    updateImageBadges(item) {
        const badges = item.querySelector('.image-badges');
        if (!badges) return;

        const card = item.querySelector('.flag-card')?.checked;
        const gallery = item.querySelector('.flag-gallery')?.checked;
        const primary = item.querySelector('.flag-primary')?.checked;

        badges.innerHTML = `
            ${primary ? '<span class="image-badge primary">Primary</span>' : ''}
            ${card ? '<span class="image-badge">Card</span>' : ''}
            ${gallery ? '<span class="image-badge">Gallery</span>' : ''}
        `;
    }

    setupImageDrag(list) {
        list.addEventListener('dragover', (event) => {
            event.preventDefault();
            const afterElement = this.getDragAfterElement(list, event.clientY);
            const dragging = this.draggedItem;
            if (!dragging) return;

            if (afterElement == null) {
                list.appendChild(dragging);
            } else {
                list.insertBefore(dragging, afterElement);
            }
        });
    }

    getDragAfterElement(list, y) {
        const draggableElements = [...list.querySelectorAll('.color-image-item:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset, element: child };
            }
            return closest;
        }, { offset: Number.NEGATIVE_INFINITY, element: null }).element;
    }

    updateGroupCount(group) {
        if (!group) return;
        const countEl = group.querySelector('.group-count');
        const count = group.querySelectorAll('.color-image-item').length;
        if (countEl) {
            countEl.textContent = `${count} image${count === 1 ? '' : 's'}`;
        }
    }

    serializeColorGroups() {
        const groups = [];
        document.querySelectorAll('.color-group').forEach(groupEl => {
            const color = groupEl.querySelector('.color-name')?.value.trim() || 'Default';
            const images = [];

            groupEl.querySelectorAll('.color-image-item').forEach(item => {
                const url = item.querySelector('img')?.getAttribute('src');
                if (!url) return;
                images.push({
                    url,
                    showInCard: item.querySelector('.flag-card')?.checked || false,
                    showInGallery: item.querySelector('.flag-gallery')?.checked || false,
                    isPrimary: item.querySelector('.flag-primary')?.checked || false
                });
            });

            groups.push({
                color,
                images: images.length > 0 ? images : []
            });
        });

        return groups;
    }

    openAdModal(adId = null) {
        const modal = document.getElementById('adModal');
        const form = document.getElementById('adForm');

        if (adId) {
            const ad = this.ads.find(a => a.id === adId);
            if (ad) {
                document.getElementById('adId').value = ad.id;
                document.getElementById('adTitle').value = ad.title;
                document.getElementById('adType').value = ad.type;
                document.getElementById('adLocation').value = ad.location;
                document.getElementById('adStatus').value = ad.status;
                document.getElementById('adContent').value = ad.content;
                document.getElementById('adStartDate').value = ad.startDate || '';
                document.getElementById('adEndDate').value = ad.endDate || '';
                document.getElementById('adLink').value = ad.link || '';
            }
        } else {
            form.reset();
            document.getElementById('adId').value = '';
        }

        modal.classList.add('active');
    }

    saveProduct() {
        const id = document.getElementById('productId').value;
        const priceLebanon = parseFloat(document.getElementById('priceLebanon').value || 0);
        const priceGhana = parseFloat(document.getElementById('priceGhana').value || 0);
        const saleLebanonPercent = parseFloat(document.getElementById('saleLebanonPercent').value || 0);
        const saleLebanonEnabled = document.getElementById('saleLebanonEnabled').checked && saleLebanonPercent > 0;
        const saleGhanaPercent = parseFloat(document.getElementById('saleGhanaPercent').value || 0);
        const saleGhanaEnabled = document.getElementById('saleGhanaEnabled').checked && saleGhanaPercent > 0;
        const colorGroups = this.serializeColorGroups();
        const colors = this.getColorsFromGroups(colorGroups, []);
        const primaryImage = this.getPrimaryImage(colorGroups);
        const product = {
            id: id ? parseInt(id) : Math.max(...this.products.map(p => p.id), 0) + 1,
            name: document.getElementById('productName').value,
            category: document.getElementById('productCategory').value,
            type: document.getElementById('productType').value,
            stock: parseInt(document.getElementById('productStock').value),
            description: document.getElementById('productDescription').value,
            sizes: document.getElementById('productSizes').value.split(',').map(s => s.trim()).filter(Boolean),
            colors,
            colorImages: colorGroups,
            image: primaryImage,
            featured: document.getElementById('productFeatured').checked,
            new: document.getElementById('productNew').checked,
            rating: 4.5,
            stores: [
                {
                    name: 'Lebanon',
                    price: priceLebanon,
                    saleEnabled: saleLebanonEnabled,
                    salePercent: saleLebanonEnabled ? saleLebanonPercent : 0,
                    salePrice: saleLebanonEnabled ? this.calculateSalePrice(priceLebanon, saleLebanonPercent) : null
                },
                {
                    name: 'Ghana',
                    price: priceGhana,
                    saleEnabled: saleGhanaEnabled,
                    salePercent: saleGhanaEnabled ? saleGhanaPercent : 0,
                    salePrice: saleGhanaEnabled ? this.calculateSalePrice(priceGhana, saleGhanaPercent) : null
                }
            ]
        };

        if (!product.image && colorGroups.length > 0 && colorGroups[0].images[0]) {
            product.image = colorGroups[0].images[0].url;
        }

        const normalized = this.normalizeProduct(product);

        if (id) {
            const index = this.products.findIndex(p => p.id === parseInt(id));
            if (index !== -1) {
                this.products[index] = normalized;
                this.saveToLocalStorage();
                this.loadProducts();
                document.getElementById('productModal').classList.remove('active');
                alert('Product updated successfully!');
            }
        } else {
            this.products.push(normalized);
            this.saveToLocalStorage();
            this.loadProducts();
            document.getElementById('productModal').classList.remove('active');
            alert('Product saved successfully!');
        }
    }

    saveAd() {
        const id = document.getElementById('adId').value;
        const ad = {
            id: id ? parseInt(id) : Math.max(...this.ads.map(a => a.id), 0) + 1,
            title: document.getElementById('adTitle').value,
            type: document.getElementById('adType').value,
            location: document.getElementById('adLocation').value,
            status: document.getElementById('adStatus').value,
            content: document.getElementById('adContent').value,
            startDate: document.getElementById('adStartDate').value,
            endDate: document.getElementById('adEndDate').value,
            link: document.getElementById('adLink').value
        };

        if (id) {
            const index = this.ads.findIndex(a => a.id === parseInt(id));
            if (index !== -1) {
                this.ads[index] = ad;
                this.saveToLocalStorage();
                this.loadAds();
                document.getElementById('adModal').classList.remove('active');
                alert('Ad updated successfully!');
            }
        } else {
            this.ads.push(ad);
            this.saveToLocalStorage();
            this.loadAds();
            document.getElementById('adModal').classList.remove('active');
            alert('Ad saved successfully!');
        }
    }

    openReviewModal(reviewId = null) {
        const modal = document.getElementById('reviewModal');
        const form = document.getElementById('reviewForm');

        if (reviewId) {
            const review = this.reviews && this.reviews.find(r => r.id === reviewId);
            if (review) {
                document.getElementById('reviewId').value = review.id;
                document.getElementById('reviewName').value = review.name;
                document.getElementById('reviewProduct').value = review.product;
                document.getElementById('reviewRating').value = review.rating;
                document.getElementById('reviewText').value = review.text;
            }
        } else {
            form.reset();
            document.getElementById('reviewId').value = '';
        }

        modal.classList.add('active');
    }

    saveReview() {
        const id = document.getElementById('reviewId').value;
        const review = {
            id: id ? parseInt(id) : Math.max(...(this.reviews || []).map(r => r.id || 0), 0) + 1,
            name: document.getElementById('reviewName').value,
            product: document.getElementById('reviewProduct').value,
            rating: parseInt(document.getElementById('reviewRating').value),
            text: document.getElementById('reviewText').value
        };

        if (!this.reviews) {
            this.reviews = [];
        }

        if (id) {
            const index = this.reviews.findIndex(r => r.id === parseInt(id));
            if (index !== -1) {
                this.reviews[index] = review;
            }
        } else {
            this.reviews.push(review);
        }

        // Save to localStorage
        localStorage.setItem('kashkhaReviews', JSON.stringify(this.reviews));
        this.loadReviews();
        document.getElementById('reviewModal').classList.remove('active');
        alert('Review saved successfully!');
    }

    deleteReview(reviewId) {
        if (confirm('Are you sure you want to delete this review?')) {
            if (this.reviews) {
                this.reviews = this.reviews.filter(r => r.id !== reviewId);
                localStorage.setItem('kashkhaReviews', JSON.stringify(this.reviews));
                this.loadReviews();
            }
        }
    }

    loadReviews() {
        // Load from localStorage
        const stored = localStorage.getItem('kashkhaReviews');
        this.reviews = stored ? JSON.parse(stored) : [];

        const tbody = document.getElementById('reviewsTableBody');
        const noReviews = document.getElementById('noReviews');

        if (!this.reviews || this.reviews.length === 0) {
            if (tbody) tbody.innerHTML = '';
            if (noReviews) noReviews.style.display = 'block';
            return;
        }

        if (noReviews) noReviews.style.display = 'none';
        if (tbody) {
            tbody.innerHTML = this.reviews.map(review => `
                <tr>
                    <td>${review.id}</td>
                    <td>${review.name}</td>
                    <td>${review.product}</td>
                    <td>${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)} (${review.rating})</td>
                    <td>${review.text.substring(0, 50)}...</td>
                    <td>
                        <button class="btn btn-small btn-secondary" onclick="admin.openReviewModal(${review.id})">Edit</button>
                        <button class="btn btn-small btn-danger" onclick="admin.deleteReview(${review.id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
    }

    saveSettings() {
        this.settings = {
            storeName: document.getElementById('storeName').value,
            storeLocation: document.getElementById('storeLocation').value,
            storeEmail: document.getElementById('storeEmail').value,
            storePhone: document.getElementById('storePhone').value,
            storeDescription: document.getElementById('storeDescription').value
        };

        this.saveToLocalStorage();
        alert('Settings saved successfully!');
    }

    editProduct(id) {
        this.openProductModal(id);
    }

    editAd(id) {
        this.openAdModal(id);
    }

    deleteProduct(id) {
        if (confirm('Are you sure you want to delete this product?')) {
            this.products = this.products.filter(p => p.id !== id);
            this.saveToLocalStorage();
            this.loadProducts();
            alert('Product deleted successfully!');
        }
    }

    deleteAd(id) {
        if (confirm('Are you sure you want to delete this ad?')) {
            this.ads = this.ads.filter(a => a.id !== id);
            this.saveToLocalStorage();
            this.loadAds();
            alert('Ad deleted successfully!');
        }
    }

    viewOrder(id) {
        const order = this.orders.find(o => o.id === id);
        if (order) {
            alert(`Order #${order.id}\nCustomer: ${order.customerName}\nTotal: ₵${order.total}\nStatus: ${order.status}`);
        }
    }

    getCategoryLabel(category) {
        const labels = {
            hijabs: 'Hijabs',
            abayas: 'Abayas',
            accessories: 'Accessories'
        };
        return labels[category] || category;
    }

    getLocationLabel(location) {
        const labels = {
            home: 'Home Page',
            products: 'Products Page',
            about: 'About Page',
            contact: 'Contact Page'
        };
        return labels[location] || location;
    }
}

// Sample data (from main.js)
const productsDatabase = [
    {
        id: 1,
        name: 'Classic Chiffon Hijab',
        category: 'hijabs',
        description: 'Soft chiffon hijab with a flowing drape for daily wear.',
        sizes: ['One Size'],
        stock: 80,
        featured: true,
        new: true,
        rating: 4.8,
        sale: { enabled: true, percent: 15 },
        stores: [
            { name: 'Lebanon', price: 24.99, salePrice: 21.24 },
            { name: 'Ghana', price: 210.00, salePrice: 178.50 }
        ],
        colorImages: [
            {
                color: 'Black',
                images: [
                    {
                        url: 'https://images.unsplash.com/photo-1583292650898-7d22cd27ca6f?w=600&h=800&fit=crop',
                        showInCard: true,
                        showInGallery: true,
                        isPrimary: true
                    }
                ]
            }
        ],
        image: 'https://images.unsplash.com/photo-1583292650898-7d22cd27ca6f?w=600&h=800&fit=crop'
    }
];

const adsDatabase = [
    {
        id: 1,
        title: 'Summer Collection Launch',
        content: '<h3>New Summer Collection</h3><p>Discover our latest summer wear collection with up to 40% discount!</p>',
        location: 'home',
        type: 'banner',
        status: 'active',
        startDate: '2026-01-01',
        endDate: '2026-03-31'
    }
];

// Initialize admin dashboard
let admin;
document.addEventListener('DOMContentLoaded', () => {
    admin = new AdminDashboard();
});
