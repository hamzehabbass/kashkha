// =====================
// KASHKHA - Auth UI
// =====================

(function initAuthUI() {
    if (!window.firebaseService) {
        console.warn('Firebase service not found. Auth UI disabled.');
        return;
    }

    const authButton = document.getElementById('authButton');
    const authModal = document.getElementById('authModal');
    const authForm = document.getElementById('authForm');
    const authToggle = document.getElementById('authToggle');
    const authSwitchText = document.getElementById('authSwitchText');
    const authModalTitle = document.getElementById('authModalTitle');
    const authSubmit = document.getElementById('authSubmit');
    const authLogout = document.getElementById('authLogout');
    const authNameGroup = document.getElementById('authNameGroup');
    const authName = document.getElementById('authName');
    const authEmail = document.getElementById('authEmail');
    const authPassword = document.getElementById('authPassword');
    const authCloseBtn = document.getElementById('authCloseBtn');
    const authUserLabel = document.getElementById('authUserLabel');

    let isSignup = false;

    const setMode = (signup) => {
        isSignup = signup;
        if (authNameGroup) authNameGroup.style.display = signup ? 'block' : 'none';
        if (authModalTitle) authModalTitle.textContent = signup ? 'Create account' : 'Sign in';
        if (authSubmit) authSubmit.textContent = signup ? 'Create account' : 'Sign in';
        if (authSwitchText) authSwitchText.textContent = signup ? 'Have an account?' : 'No account?';
        if (authToggle) authToggle.textContent = signup ? 'Sign in' : 'Create one';
    };

    const openModal = () => {
        if (authModal) authModal.classList.add('active');
    };

    const closeModal = () => {
        if (authModal) authModal.classList.remove('active');
    };

    if (authButton) {
        authButton.addEventListener('click', () => {
            openModal();
        });
    }

    if (authCloseBtn) {
        authCloseBtn.addEventListener('click', closeModal);
    }

    if (authModal) {
        authModal.addEventListener('click', (event) => {
            if (event.target === authModal) closeModal();
        });
    }

    if (authToggle) {
        authToggle.addEventListener('click', () => setMode(!isSignup));
    }

    if (authForm) {
        authForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!authEmail || !authPassword) return;
            const email = authEmail.value.trim();
            const password = authPassword.value.trim();
            const name = authName ? authName.value.trim() : '';
            try {
                if (isSignup) {
                    await window.firebaseService.signUp(email, password, name);
                } else {
                    await window.firebaseService.signIn(email, password);
                }
                closeModal();
            } catch (error) {
                alert(error.message || 'Authentication failed');
            }
        });
    }

    if (authLogout) {
        authLogout.addEventListener('click', async () => {
            await window.firebaseService.signOut();
            closeModal();
        });
    }

    const updateUI = (user, role) => {
        const label = user ? (user.displayName || user.email || 'Account') : 'Sign in';
        if (authUserLabel) authUserLabel.textContent = label;
        if (authButton) {
            if (authButton.classList.contains('nav-icon')) {
                const span = authButton.querySelector('.auth-label');
                if (span) span.textContent = label;
            } else {
                authButton.textContent = user ? 'Account' : 'Sign in';
            }
        }
        if (authLogout) authLogout.style.display = user ? 'block' : 'none';
        document.body.classList.toggle('is-authenticated', !!user);
        document.body.dataset.role = role || 'guest';
        window.dispatchEvent(new CustomEvent('authChanged', { detail: { user, role } }));
    };

    setMode(false);

    window.firebaseService.onAuthChanged(async (user) => {
        if (user) {
            await window.firebaseService.ensureUserProfile(user);
        }
        const role = await window.firebaseService.getUserRole(user);
        updateUI(user, role);
    });
})();
