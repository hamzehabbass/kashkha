// =====================
// KASHKHA - Product Image Swiper
// Simple swiper for product images with indicators
// =====================

class ProductImageSwiper {
    constructor(container) {
        this.container = container;
        this.currentIndex = 0;
        this.images = [];
        this.autoTimer = null;
        this.init();
    }

    init() {
        this.images = this.container.querySelectorAll('.swiper-image');
        if (this.images.length <= 1) return;

        this.createIndicators();
        this.setupControls();
        this.setupHoverAuto();
        this.showImage(0);
    }

    createIndicators() {
        const indicatorsContainer = document.createElement('div');
        indicatorsContainer.className = 'swiper-indicators';
        
        this.images.forEach((_, index) => {
            const indicator = document.createElement('button');
            indicator.className = `swiper-indicator ${index === 0 ? 'active' : ''}`;
            indicator.setAttribute('data-index', index);
            indicator.addEventListener('click', () => this.showImage(index));
            indicatorsContainer.appendChild(indicator);
        });
        
        this.container.appendChild(indicatorsContainer);
        this.indicators = indicatorsContainer.querySelectorAll('.swiper-indicator');
    }

    setupControls() {
        const prevBtn = document.createElement('button');
        prevBtn.className = 'swiper-control swiper-prev';
        prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
        prevBtn.addEventListener('click', () => this.prev());
        
        const nextBtn = document.createElement('button');
        nextBtn.className = 'swiper-control swiper-next';
        nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
        nextBtn.addEventListener('click', () => this.next());
        
        this.container.appendChild(prevBtn);
        this.container.appendChild(nextBtn);
    }

    showImage(index) {
        this.currentIndex = (index + this.images.length) % this.images.length;
        
        this.images.forEach((img, i) => {
            img.style.display = 'block';
            img.classList.toggle('is-active', i === this.currentIndex);
        });
        
        if (this.indicators) {
            this.indicators.forEach(ind => {
                ind.classList.remove('active');
                if (parseInt(ind.getAttribute('data-index')) === this.currentIndex) {
                    ind.classList.add('active');
                }
            });
        }
    }

    next() {
        this.showImage(this.currentIndex + 1);
    }

    prev() {
        this.showImage(this.currentIndex - 1);
    }

    setupHoverAuto() {
        const start = () => this.startAuto();
        const stop = () => this.stopAuto();

        this.container.addEventListener('mouseenter', start);
        this.container.addEventListener('mouseleave', stop);
        this.container.addEventListener('pointerenter', start);
        this.container.addEventListener('pointerleave', stop);
    }

    startAuto() {
        if (this.autoTimer || this.images.length <= 1) return;
        this.autoTimer = setInterval(() => this.next(), 1400);
    }

    stopAuto() {
        if (!this.autoTimer) return;
        clearInterval(this.autoTimer);
        this.autoTimer = null;
    }
}

// Auto-initialize swipers on page load
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.product-image-swiper').forEach(elem => {
        new ProductImageSwiper(elem);
    });
});
