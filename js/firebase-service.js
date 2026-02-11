// =====================
// KASHKHA - Firebase Service Layer
// =====================

(function initFirebaseService() {
    if (!window.firebase || !window.kashkhaFirebase) {
        console.warn('Firebase is not available.');
        return;
    }

    const auth = window.kashkhaFirebase.auth;
    const db = window.kashkhaFirebase.db;
    const storage = window.kashkhaFirebase.storage;

    const getDataPath = (fileName) => {
        return window.location.pathname.includes('/admin') ? `../data/${fileName}` : `./data/${fileName}`;
    };

    const chunkArray = (items, size) => {
        const chunks = [];
        for (let i = 0; i < items.length; i += size) {
            chunks.push(items.slice(i, i + size));
        }
        return chunks;
    };

    const buildStoragePath = (folder, fileName) => {
        const safeName = (fileName || 'image')
            .replace(/[^a-zA-Z0-9._-]/g, '_')
            .slice(0, 120);
        const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        return `${folder}/${suffix}_${safeName}`;
    };

    const firebaseService = {
        auth,
        db,
        getCurrentUser() {
            return auth.currentUser || null;
        },
        onAuthChanged(callback) {
            if (!auth) return () => {};
            return auth.onAuthStateChanged(callback);
        },
        signIn(email, password) {
            return auth.signInWithEmailAndPassword(email, password);
        },
        async signUp(email, password, displayName) {
            const credential = await auth.createUserWithEmailAndPassword(email, password);
            if (displayName) {
                await credential.user.updateProfile({ displayName });
            }
            await this.ensureUserProfile(credential.user);
            return credential;
        },
        signOut() {
            return auth.signOut();
        },
        async ensureUserProfile(user) {
            if (!user) return;
            const ref = db.collection('users').doc(user.uid);
            const snapshot = await ref.get();
            if (!snapshot.exists) {
                await ref.set({
                    email: user.email || '',
                    displayName: user.displayName || '',
                    role: 'customer',
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
        },
        async getUserRole(user) {
            if (!user) return 'guest';
            const snapshot = await db.collection('users').doc(user.uid).get();
            if (!snapshot.exists) return 'customer';
            return snapshot.data().role || 'customer';
        },
        async getProducts() {
            const snapshot = await db.collection('products').get();
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
        async seedProductsIfEmpty() {
            const snapshot = await db.collection('products').limit(1).get();
            if (!snapshot.empty) return;
            const response = await fetch(getDataPath('products.json'));
            if (!response.ok) throw new Error('Failed to load products seed data');
            const products = await response.json();
            if (Array.isArray(products) && products.length > 0) {
                await this.saveProducts(products);
            }
        },
        async getAds() {
            const snapshot = await db.collection('ads').get();
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
        async seedAdsIfEmpty() {
            const snapshot = await db.collection('ads').limit(1).get();
            if (!snapshot.empty) return;
            const response = await fetch(getDataPath('ads.json'));
            if (!response.ok) throw new Error('Failed to load ads seed data');
            const ads = await response.json();
            if (Array.isArray(ads) && ads.length > 0) {
                await this.saveAds(ads);
            }
        },
        async getOrders() {
            const snapshot = await db.collection('orders').get();
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
        async getReviews() {
            const snapshot = await db.collection('reviews').get();
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
        async getProductTypes(category) {
            if (!category) return [];
            try {
                const doc = await db.collection('productTypes').doc(category).get();
                if (doc.exists) {
                    return doc.data().types || [];
                }
                return [];
            } catch (error) {
                console.error('Error getting product types:', error);
                return [];
            }
        },
        async saveProductType(category, type) {
            if (!category || !type) return;
            try {
                const docRef = db.collection('productTypes').doc(category);
                const doc = await docRef.get();
                let types = [];
                
                if (doc.exists) {
                    types = doc.data().types || [];
                }
                
                // Add type if not already present
                if (!types.includes(type.trim())) {
                    types.push(type.trim());
                    types.sort(); // Keep alphabetically sorted
                }
                
                await docRef.set({ types }, { merge: true });
            } catch (error) {
                console.error('Error saving product type:', error);
            }
        },
        async getProductCategories() {
            try {
                const doc = await db.collection('config').doc('productCategories').get();
                if (doc.exists) {
                    return doc.data().categories || [];
                }
                return [];
            } catch (error) {
                console.error('Error getting product categories:', error);
                return [];
            }
        },
        async saveProductCategory(category) {
            if (!category) return;
            try {
                const docRef = db.collection('config').doc('productCategories');
                const doc = await docRef.get();
                let categories = [];
                
                if (doc.exists) {
                    categories = doc.data().categories || [];
                }
                
                // Add category if not already present
                if (!categories.includes(category.trim())) {
                    categories.push(category.trim());
                    categories.sort(); // Keep alphabetically sorted
                }
                
                await docRef.set({ categories }, { merge: true });
            } catch (error) {
                console.error('Error saving product category:', error);
            }
        },
        async saveOrder(order) {
            const ref = db.collection('orders').doc(String(order.id || Date.now()));
            await ref.set({
                ...order,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
        },
        async saveCart(items) {
            const user = this.getCurrentUser();
            if (!user) return;
            const ref = db.collection('carts').doc(user.uid);
            await ref.set({
                items: items || [],
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
        },
        async loadCart() {
            const user = this.getCurrentUser();
            if (!user) return null;
            const snapshot = await db.collection('carts').doc(user.uid).get();
            return snapshot.exists ? snapshot.data().items || [] : [];
        },
        async saveWishlist(items) {
            const user = this.getCurrentUser();
            if (!user) return;
            const ref = db.collection('wishlists').doc(user.uid);
            await ref.set({
                items: items || [],
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
        },
        async loadWishlist() {
            const user = this.getCurrentUser();
            if (!user) return null;
            const snapshot = await db.collection('wishlists').doc(user.uid).get();
            return snapshot.exists ? snapshot.data().items || [] : [];
        },
        async saveProducts(products) {
            if (!Array.isArray(products) || products.length === 0) return;
            const chunks = chunkArray(products, 450);
            for (const chunk of chunks) {
                const batch = db.batch();
                chunk.forEach(product => {
                    const docId = product.id ? String(product.id) : db.collection('products').doc().id;
                    const ref = db.collection('products').doc(docId);
                    batch.set(ref, { ...product, id: docId }, { merge: true });
                });
                await batch.commit();
            }
        },
        async saveAds(ads) {
            if (!Array.isArray(ads) || ads.length === 0) return;
            const chunks = chunkArray(ads, 450);
            for (const chunk of chunks) {
                const batch = db.batch();
                chunk.forEach(ad => {
                    const docId = ad.id ? String(ad.id) : db.collection('ads').doc().id;
                    const ref = db.collection('ads').doc(docId);
                    batch.set(ref, { ...ad, id: docId }, { merge: true });
                });
                await batch.commit();
            }
        },
        async saveReviews(reviews) {
            if (!Array.isArray(reviews) || reviews.length === 0) return;
            const chunks = chunkArray(reviews, 450);
            for (const chunk of chunks) {
                const batch = db.batch();
                chunk.forEach(review => {
                    const docId = review.id ? String(review.id) : db.collection('reviews').doc().id;
                    const ref = db.collection('reviews').doc(docId);
                    batch.set(ref, { ...review, id: docId }, { merge: true });
                });
                await batch.commit();
            }
        },
        async uploadImage(file, folder = 'products') {
            if (!storage || !file) return null;
            const path = buildStoragePath(folder, file.name);
            const ref = storage.ref().child(path);
            const snapshot = await ref.put(file);
            return snapshot.ref.getDownloadURL();
        },
        async deleteProduct(id) {
            if (!id) return;
            await db.collection('products').doc(String(id)).delete();
        },
        async deleteAd(id) {
            if (!id) return;
            await db.collection('ads').doc(String(id)).delete();
        },
        async deleteReview(id) {
            if (!id) return;
            await db.collection('reviews').doc(String(id)).delete();
        },
        async saveSettings(settings) {
            await db.collection('settings').doc('store').set({
                ...settings,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
        },
        async getSettings() {
            const snapshot = await db.collection('settings').doc('store').get();
            return snapshot.exists ? snapshot.data() : null;
        },
        async saveContactMessage(message) {
            const ref = db.collection('contacts').doc();
            await ref.set({
                ...message,
                id: ref.id,
                status: 'new',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return ref.id;
        },
        async getContactMessages() {
            const snapshot = await db.collection('contacts').orderBy('createdAt', 'desc').get();
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
    };

    window.firebaseService = firebaseService;
})();
