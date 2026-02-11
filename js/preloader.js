// =====================
// PRELOADER FUNCTIONALITY
// =====================

// Hide preloader when page is fully loaded
window.addEventListener('load', function() {
    const preloader = document.getElementById('preloader');
    
    if (preloader) {
        // Add fade-out class
        preloader.classList.add('fade-out');
        
        // Remove preloader from DOM after fade animation completes
        setTimeout(function() {
            preloader.style.display = 'none';
        }, 400);
    }
});

// Fallback: Hide preloader after 1.2 seconds if load event doesn't fire
setTimeout(function() {
    const preloader = document.getElementById('preloader');
    if (preloader && !preloader.classList.contains('fade-out')) {
        preloader.classList.add('fade-out');
        setTimeout(function() {
            preloader.style.display = 'none';
        }, 400);
    }
}, 1200);
