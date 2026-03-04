/**
 * GOURMET THEME - Core Utilities
 * Helper functions for Salla Twilight Engine
 */

const GourmetUtils = {
  /**
   * Format price with currency
   * @param {number} price - Price value
   * @param {string} currency - Currency code
   * @returns {string} Formatted price
   */
  formatPrice(price, currency = 'SAR') {
    if (!price && price !== 0) return '';
    
    const formatter = new Intl.NumberFormat(
      document.documentElement.lang === 'ar' ? 'ar-SA' : 'en-US',
      {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2
      }
    );
    
    return formatter.format(price);
  },

  /**
   * Debounce function calls
   * @param {Function} func - Function to debounce
   * @param {number} wait - Milliseconds to wait
   * @returns {Function} Debounced function
   */
  debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  /**
   * Throttle function calls
   * @param {Function} func - Function to throttle
   * @param {number} limit - Milliseconds limit
   * @returns {Function} Throttled function
   */
  throttle(func, limit = 100) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  /**
   * Lazy load images with Intersection Observer
   * @param {string} selector - CSS selector for images
   */
  lazyLoadImages(selector = '.lazy-image') {
    if (!('IntersectionObserver' in window)) {
      // Fallback for browsers without Intersection Observer
      document.querySelectorAll(selector).forEach(img => {
        img.src = img.dataset.src;
        img.classList.add('loaded');
      });
      return;
    }

    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.onload = () => img.classList.add('loaded');
          observer.unobserve(img);
        }
      });
    }, {
      rootMargin: '50px 0px',
      threshold: 0.01
    });

    document.querySelectorAll(selector).forEach(img => {
      imageObserver.observe(img);
    });
  },

  /**
   * Scroll reveal animation trigger
   * @param {string} selector - Elements to reveal
   */
  initScrollReveal(selector = '.reveal, .reveal-stagger') {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll(selector).forEach(el => {
        el.classList.add('visible');
      });
      return;
    }

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll(selector).forEach(el => {
      revealObserver.observe(el);
    });
  },

  /**
   * Smooth scroll to element
   * @param {string} target - Target element selector or ID
   * @param {number} offset - Offset from top (for fixed header)
   */
  smoothScrollTo(target, offset = 100) {
    const element = document.querySelector(target);
    if (!element) return;

    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  },

  /**
   * Check if element is in viewport
   * @param {HTMLElement} element - Element to check
   * @returns {boolean}
   */
  isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  },

  /**
   * Get current cart data from Salla API or localStorage
   * @returns {Promise<Object>} Cart data
   */
  async getCartData() {
    // Try to get from Salla cart API first
    if (window.salla?.cart) {
      return window.salla.cart.get();
    }
    
    // Fallback to localStorage
    const cart = localStorage.getItem('gourmet_cart');
    return cart ? JSON.parse(cart) : { items: [], count: 0, total: 0 };
  },

  /**
   * Save cart data
   * @param {Object} cartData - Cart data to save
   */
  saveCartData(cartData) {
    localStorage.setItem('gourmet_cart', JSON.stringify(cartData));
  },

  /**
   * Show toast notification
   * @param {string} message - Toast message
   * @param {string} type - Toast type (success, error)
   * @param {number} duration - Duration in ms
   */
  showToast(message, type = 'success', duration = 3000) {
    // Remove existing toasts
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        ${type === 'success' 
          ? '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M16.667 5l-9.167 9.167L3.333 10"/>'
          : '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M10 10l4-4m0 0l4 4m-4-4v12"/>'
        }
      </svg>
      <span>${message}</span>
    `;

    document.body.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add('active');
    });

    setTimeout(() => {
      toast.classList.remove('active');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  },

  /**
   * Add ripple effect to button
   * @param {HTMLElement} button - Button element
   * @param {Event} event - Click event
   */
  addRipple(button, event) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      left: ${x}px;
      top: ${y}px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      transform: scale(0);
      animation: ripple 0.6s ease-out;
      pointer-events: none;
    `;

    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  },

  /**
   * Detect touch device
   * @returns {boolean}
   */
  isTouchDevice() {
    return window.matchMedia('(pointer: coarse)').matches;
  },

  /**
   * Lock body scroll
   */
  lockBodyScroll() {
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;
  },

  /**
   * Unlock body scroll
   */
  unlockBodyScroll() {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }
};

// Add ripple keyframes to document if not present
if (!document.querySelector('#ripple-style')) {
  const style = document.createElement('style');
  style.id = 'ripple-style';
  style.textContent = `
    @keyframes ripple {
      to {
        transform: scale(2);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}

// Export for use in other modules
window.GourmetUtils = GourmetUtils;
