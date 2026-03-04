/**
 * GOURMET THEME - Main Application Entry Point
 * Initializes all modules and handles global events
 */

class GourmetApp {
  constructor() {
    this.modules = {};
    this.isReady = false;
    
    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.boot());
    } else {
      this.boot();
    }
  }

  async boot() {
    console.log('🍽️  Gourmet Theme Initializing...');

    try {
      // Initialize utilities first
      this.initUtilities();
      
      // Initialize core modules
      await this.initModules();
      
      // Setup global event handlers
      this.bindGlobalEvents();
      
      // Mark as ready
      this.isReady = true;
      document.body.classList.add('gourmet-ready');
      
      // Dispatch ready event
      window.dispatchEvent(new CustomEvent('gourmet:ready', {
        detail: { app: this }
      }));

      console.log('✅ Gourmet Theme Ready');

    } catch (error) {
      console.error('❌ Failed to initialize Gourmet Theme:', error);
    }
  }

  initUtilities() {
    // Ensure utilities are available globally
    if (!window.GourmetUtils) {
      console.warn('GourmetUtils not loaded');
    }
  }

  async initModules() {
    // Modules are auto-initialized by their own scripts
    // Here we just verify they're available
    
    const requiredModules = [
      'GourmetUtils',
      'gourmetCart',
      'productModal',
      'comboBuilder',
      'behaviorTriggers',
      'upsellManager'
    ];

    const checkInterval = 100;
    const maxAttempts = 50;
    let attempts = 0;

    const waitForModules = () => {
      return new Promise((resolve) => {
        const check = () => {
          attempts++;
          const loaded = requiredModules.filter(m => window[m] !== undefined);
          
          if (loaded.length === requiredModules.length || attempts >= maxAttempts) {
            resolve(loaded);
          } else {
            setTimeout(check, checkInterval);
          }
        };
        check();
      });
    };

    const loaded = await waitForModules();
    console.log(`📦 Loaded ${loaded.length}/${requiredModules.length} modules`);
  }

  bindGlobalEvents() {
    // Handle Salla events if available
    if (window.salla) {
      this.bindSallaEvents();
    }

    // Handle browser events
    window.addEventListener('online', () => {
      GourmetUtils.showToast('Back online', 'success');
    });

    window.addEventListener('offline', () => {
      GourmetUtils.showToast('You are offline', 'error');
    });

    // Handle resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        window.dispatchEvent(new CustomEvent('gourmet:resize'));
      }, 250);
    });

    // Handle visibility change (tab switching)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        // Refresh cart when user returns
        if (window.gourmetCart) {
          window.gourmetCart.loadCart();
        }
      }
    });

    // Handle cart updates from other sources
    document.addEventListener('cart:updated', (e) => {
      console.log('Cart updated:', e.detail);
    });
  }

  bindSallaEvents() {
    // Listen to Salla cart events
    if (window.salla?.cart?.on) {
      window.salla.cart.on('updated', (cart) => {
        window.dispatchEvent(new CustomEvent('salla:cartUpdated', {
          detail: cart
        }));
      });
    }

    // Listen to Salla wishlist events
    if (window.salla?.wishlist?.on) {
      window.salla.wishlist.on('updated', (wishlist) => {
        window.dispatchEvent(new CustomEvent('salla:wishlistUpdated', {
          detail: wishlist
        }));
      });
    }
  }

  // Public API for external access
  getCart() {
    return window.gourmetCart;
  }

  openCart() {
    window.gourmetCart?.open();
  }

  closeCart() {
    window.gourmetCart?.close();
  }

  openProductModal(productId, productData) {
    window.productModal?.open(productId, productData);
  }

  showToast(message, type = 'success') {
    GourmetUtils?.showToast(message, type);
  }
}

// Initialize the app
const app = new GourmetApp();
window.gourmetApp = app;

// Expose convenience methods
document.addEventListener('gourmet:ready', () => {
  // Quick access methods
  window.cart = () => app.openCart();
  window.toast = (msg, type) => app.showToast(msg, type);
});
