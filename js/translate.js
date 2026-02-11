// =====================
// Language Switcher with Google Translate Integration
// =====================

const languages = {
    'en': { name: 'English', code: 'EN' },
    'fr': { name: 'Français', code: 'FR' },
    'it': { name: 'Italiano', code: 'IT' },
    'de': { name: 'Deutsch', code: 'DE' },
    'ru': { name: 'Русский', code: 'RU' }
};

// Change language function
function changeLanguage(lang) {
    console.log('Changing language to:', lang);
    
    // Store selected language
    localStorage.setItem('selectedLanguage', lang);
    
    // Update UI
    updateLanguageDisplay(lang);
    
    // Trigger Google Translate
    let retryCount = 0;
    const maxRetries = 50;
    
    const triggerTranslation = () => {
        const selectElement = document.querySelector('select.goog-te-combo');
        
        if (selectElement) {
            console.log('✓ Google Translate ready');
            
            // Set language: empty string for English (original), language code for others
            selectElement.value = (lang === 'en') ? '' : lang;
            selectElement.dispatchEvent(new Event('change', { bubbles: true }));
            
            console.log('✓ Translation triggered:', lang);
        } else {
            retryCount++;
            if (retryCount < maxRetries) {
                setTimeout(triggerTranslation, 100);
            } else {
                console.error('✗ Google Translate not initialized');
            }
        }
    };
    
    setTimeout(triggerTranslation, 100);
}

// Update language display
function updateLanguageDisplay(lang) {
    const currentLang = document.getElementById('currentLang');
    const footerLangDisplay = document.getElementById('footerLangDisplay');
    
    if (currentLang && languages[lang]) {
        currentLang.textContent = languages[lang].code;
    }
    if (footerLangDisplay && languages[lang]) {
        footerLangDisplay.textContent = languages[lang].name;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing language system...');
    
    // Check for saved language
    const savedLanguage = localStorage.getItem('selectedLanguage') || 'en';
    updateLanguageDisplay(savedLanguage);
    
    // Apply saved language after Google Translate loads
    if (savedLanguage && savedLanguage !== 'en') {
        setTimeout(() => changeLanguage(savedLanguage), 2000);
    }
    
    // Setup language menu click handlers
    setupLanguageMenus();
});

function setupLanguageMenus() {
    // Header language links
    const headerMenu = document.getElementById('languageMenu');
    if (headerMenu) {
        headerMenu.querySelectorAll('a[data-lang]').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const lang = this.getAttribute('data-lang');
                changeLanguage(lang);
                // Close menu
                headerMenu.classList.remove('active');
            });
        });
    }
    
    // Footer language links
    const footerMenu = document.getElementById('footerLanguageMenu');
    if (footerMenu) {
        footerMenu.querySelectorAll('a[data-lang]').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const lang = this.getAttribute('data-lang');
                changeLanguage(lang);
                // Close menu
                footerMenu.classList.remove('active');
            });
        });
    }
    
    // Toggle header menu on button click
    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
        langToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const menu = document.getElementById('languageMenu');
            if (menu) {
                menu.classList.toggle('active');
            }
        });
    }
    
    // Toggle footer menu on button click
    const footerLangButton = document.querySelector('.language-selector');
    if (footerLangButton) {
        footerLangButton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const menu = document.getElementById('footerLanguageMenu');
            if (menu) {
                menu.classList.toggle('active');
            }
        });
    }
    
    // Close menus when clicking outside
    document.addEventListener('click', function(e) {
        if (headerMenu && !e.target.closest('.language-dropdown')) {
            headerMenu.classList.remove('active');
        }
        if (footerMenu && !e.target.closest('.footer-language-dropdown')) {
            footerMenu.classList.remove('active');
        }
    });
}

// Hide Google Translate UI elements
window.addEventListener('load', function() {
    setTimeout(function() {
        // Hide banner
        const frames = document.querySelectorAll('.goog-te-banner-frame');
        frames.forEach(frame => frame.style.display = 'none');
        
        // Fix body positioning
        if (document.body) {
            document.body.style.top = '0';
            document.body.style.position = 'static';
        }
        
        // Add CSS to hide all Google UI
        const style = document.createElement('style');
        style.innerHTML = `
            .goog-te-banner-frame,
            .goog-te-banner-frame.skiptranslate {
                display: none !important;
            }
            body {
                top: 0 !important;
                position: static !important;
            }
            #google_translate_element {
                display: none !important;
            }
            .skiptranslate iframe {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
        
        console.log('✓ Google Translate UI hidden');
    }, 1000);
});
