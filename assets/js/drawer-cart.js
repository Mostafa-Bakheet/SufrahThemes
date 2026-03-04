/**
 * GOURMET THEME - Drawer Cart Module
 * Slide-in cart panel with live updates
 */

class GourmetCart {
  constructor() {
    this.drawer = document.getElementById('drawer-cart');
    this.overlay = document.getElementById('drawer-overlay');
    this.itemsContainer = document.getElementById('cart-items');
    this.subtotalEl = document.getElementById('cart-subtotal');
    this.countEl = document.getElementById('cart-count');
    this.emptyState = document.getElementById('cart-empty');
    
    this.items = [];
    this.isOpen = false;
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.loadCart();
  }

  bindEvents() {
    // Open cart buttons
    document.querySelectorAll('[data-open-cart]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.open();
      });
    });

    // Close buttons
    this.drawer?.querySelector('[data-close-cart]')?.addEventListener('click', () => {
      this.close();
    });

    this.overlay?.addEventListener('click', () => {
      this.close();
    });

    // Keyboard escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });

    // Quantity buttons delegation
    this.itemsContainer?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cart-action]');
      if (!btn) return;

      const action = btn.dataset.cartAction;
      const itemId = btn.closest('[data-cart-item]')?.dataset.cartItem;

      if (action === 'increase') {
        this.updateQuantity(itemId, 1);
      } else if (action === 'decrease') {
        this.updateQuantity(itemId, -1);
      } else if (action === 'remove') {
        this.removeItem(itemId);
      }
    });

    // Checkout button
    this.drawer?.querySelector('[data-checkout]')?.addEventListener('click', () => {
      this.checkout();
    });
  }

  open() {
    if (!this.drawer) return;
    
    this.isOpen = true;
    this.drawer.classList.add('active');
    this.overlay?.classList.add('active');
    GourmetUtils.lockBodyScroll();
    
    // Refresh cart data when opening
    this.loadCart();
  }

  close() {
    if (!this.drawer) return;
    
    this.isOpen = false;
    this.drawer.classList.remove('active');
    this.overlay?.classList.remove('active');
    GourmetUtils.unlockBodyScroll();
  }

  async loadCart() {
    try {
      // Try Salla API first
      if (window.salla?.cart?.get) {
        const cartData = await window.salla.cart.get();
        this.items = cartData.items || [];
        this.updateUI(cartData);
      } else {
        // Fallback to localStorage
        const localCart = GourmetUtils.getCartData();
        this.items = localCart.items || [];
        this.updateUI(localCart);
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
    }
  }

  async addItem(product, quantity = 1, options = {}) {
    try {
      // Try Salla API
      if (window.salla?.cart?.addItem) {
        await window.salla.cart.addItem({
          product_id: product.id,
          quantity: quantity,
          options: options
        });
      } else {
        // Local cart fallback
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          this.items.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: quantity
          });
        }
        
        this.saveCart();
      }

      // Update UI
      await this.loadCart();
      this.updateCartCount();
      
      // Show success feedback
      GourmetUtils.showToast(
        quantity === 1 ? 'Added to cart' : `${quantity} items added`,
        'success'
      );

    } catch (error) {
      console.error('Failed to add item:', error);
      GourmetUtils.showToast('Failed to add item', 'error');
    }
  }

  async updateQuantity(itemId, change) {
    const item = this.items.find(i => i.id === itemId);
    if (!item) return;

    const newQuantity = item.quantity + change;

    if (newQuantity <= 0) {
      this.removeItem(itemId);
      return;
    }

    try {
      // Try Salla API
      if (window.salla?.cart?.updateItem) {
        await window.salla.cart.updateItem(itemId, { quantity: newQuantity });
      } else {
        item.quantity = newQuantity;
        this.saveCart();
      }

      // Animate the quantity change
      const qtyEl = this.drawer?.querySelector(`[data-cart-item="${itemId}"] .quantity-value`);
      if (qtyEl) {
        qtyEl.classList.add('changing');
        setTimeout(() => qtyEl.classList.remove('changing'), 300);
      }

      await this.loadCart();

    } catch (error) {
      console.error('Failed to update quantity:', error);
    }
  }

  async removeItem(itemId) {
    const itemEl = this.drawer?.querySelector(`[data-cart-item="${itemId}"]`);
    
    if (itemEl) {
      itemEl.classList.add('removing');
      await new Promise(r => setTimeout(r, 300));
    }

    try {
      // Try Salla API
      if (window.salla?.cart?.removeItem) {
        await window.salla.cart.removeItem(itemId);
      } else {
        this.items = this.items.filter(i => i.id !== itemId);
        this.saveCart();
      }

      await this.loadCart();
      this.updateCartCount();

    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  }

  saveCart() {
    const cartData = {
      items: this.items,
      count: this.items.reduce((sum, item) => sum + item.quantity, 0),
      total: this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    };
    GourmetUtils.saveCartData(cartData);
  }

  updateUI(cartData) {
    const items = cartData.items || [];
    const count = cartData.count || items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartData.total || items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Update count badge
    if (this.countEl) {
      this.countEl.textContent = count;
      this.countEl.style.display = count > 0 ? 'flex' : 'none';
    }

    // Update subtotal
    if (this.subtotalEl) {
      this.subtotalEl.textContent = GourmetUtils.formatPrice(subtotal);
    }

    // Show/hide empty state
    if (this.emptyState) {
      this.emptyState.style.display = items.length === 0 ? 'block' : 'none';
    }

    // Render items
    if (this.itemsContainer) {
      if (items.length === 0) {
        this.itemsContainer.innerHTML = '';
      } else {
        this.itemsContainer.innerHTML = items.map(item => this.renderCartItem(item)).join('');
      }
    }

    // Update checkout button state
    const checkoutBtn = this.drawer?.querySelector('[data-checkout]');
    if (checkoutBtn) {
      checkoutBtn.disabled = items.length === 0;
      checkoutBtn.style.opacity = items.length === 0 ? '0.5' : '1';
    }
  }

  renderCartItem(item) {
    return `
      <li class="cart-item" data-cart-item="${item.id}">
        <div class="cart-item-image">
          <img src="${item.image}" alt="${item.name}" loading="lazy">
        </div>
        <div class="cart-item-details">
          <h4 class="cart-item-name">${item.name}</h4>
          <p class="cart-item-price">${GourmetUtils.formatPrice(item.price)}</p>
        </div>
        <div class="cart-item-actions">
          <button class="qty-btn" data-cart-action="decrease" aria-label="Decrease quantity">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
          <span class="quantity-value">${item.quantity}</span>
          <button class="qty-btn" data-cart-action="increase" aria-label="Increase quantity">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M8 3v10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <button class="cart-item-remove" data-cart-action="remove" aria-label="Remove item">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M4.5 4.5l9 9m0-9l-9 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
      </li>
    `;
  }

  updateCartCount() {
    const count = this.items.reduce((sum, item) => sum + item.quantity, 0);
    
    document.querySelectorAll('[data-cart-count]').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  checkout() {
    if (window.salla?.checkout?.open) {
      window.salla.checkout.open();
    } else {
      window.location.href = '/checkout';
    }
  }
}

// Initialize cart when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.gourmetCart = new GourmetCart();
});
