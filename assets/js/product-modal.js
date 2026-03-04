/**
 * GOURMET THEME - Product Modal Module
 * Quick view modal for product details, addons, and ingredients
 */

class ProductModal {
  constructor() {
    this.overlay = null;
    this.modal = null;
    this.currentProduct = null;
    this.selectedOptions = {};
    this.quantity = 1;
    
    this.init();
  }

  init() {
    this.createModalStructure();
    this.bindEvents();
  }

  createModalStructure() {
    // Check if modal already exists
    if (document.getElementById('product-modal-overlay')) return;

    const modalHTML = `
      <div id="product-modal-overlay" class="modal-overlay">
        <div id="product-modal" class="modal">
          <div class="modal-header">
            <img id="modal-product-image" src="" alt="">
            <button class="modal-close" data-modal-close aria-label="Close modal">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="modal-product-info">
              <h2 id="modal-product-name" class="font-heading text-2xl mb-2"></h2>
              <p id="modal-product-price" class="text-primary text-xl font-bold mb-3"></p>
              <p id="modal-product-description" class="text-muted mb-6"></p>
            </div>
            
            <!-- Calories & Tags -->
            <div id="modal-product-meta" class="flex gap-2 mb-6"></div>
            
            <!-- Add-ons Section -->
            <div id="modal-addons" class="modal-section hidden">
              <h3 class="section-label mb-4">Add-ons</h3>
              <div id="modal-addons-list" class="modal-options-list"></div>
            </div>
            
            <!-- Options Section -->
            <div id="modal-options" class="modal-section hidden">
              <h3 class="section-label mb-4">Options</h3>
              <div id="modal-options-list" class="modal-options-list"></div>
            </div>
            
            <!-- Special Instructions -->
            <div class="modal-section">
              <h3 class="section-label mb-4">Special Instructions</h3>
              <textarea 
                id="modal-instructions" 
                class="modal-textarea" 
                placeholder="Any special requests? (e.g., no onions, extra spicy...)"
                rows="2"
              ></textarea>
            </div>
            
            <!-- Quantity & Add to Cart -->
            <div class="modal-footer">
              <div class="modal-quantity">
                <button class="qty-btn" data-qty-action="decrease" aria-label="Decrease">
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <path d="M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
                <span id="modal-quantity" class="quantity-value">1</span>
                <button class="qty-btn" data-qty-action="increase" aria-label="Increase">
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <path d="M3 8h10M8 3v10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
              <button id="modal-add-btn" class="btn btn-primary btn-lg modal-add-btn">
                <span>Add to Cart</span>
                <span id="modal-total-price" class="modal-total"></span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    this.overlay = document.getElementById('product-modal-overlay');
    this.modal = document.getElementById('product-modal');
  }

  bindEvents() {
    // Open modal buttons
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-modal]');
      if (btn) {
        e.preventDefault();
        const productId = btn.dataset.productId;
        const productData = btn.dataset.product ? JSON.parse(btn.dataset.product) : null;
        this.open(productId, productData);
      }
    });

    // Close modal
    this.overlay?.addEventListener('click', (e) => {
      if (e.target === this.overlay || e.target.closest('[data-modal-close]')) {
        this.close();
      }
    });

    // Keyboard escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen()) {
        this.close();
      }
    });

    // Quantity buttons
    this.modal?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qty-action]');
      if (btn) {
        const action = btn.dataset.qtyAction;
        this.updateQuantity(action === 'increase' ? 1 : -1);
      }
    });

    // Add to cart
    this.modal?.querySelector('#modal-add-btn')?.addEventListener('click', () => {
      this.addToCart();
    });

    // Options/Addons selection
    this.modal?.addEventListener('change', (e) => {
      if (e.target.matches('[data-option]') || e.target.matches('[data-addon]')) {
        this.updateTotal();
      }
    });
  }

  async open(productId, productData = null) {
    this.selectedOptions = {};
    this.quantity = 1;

    // Get product data
    if (productData) {
      this.currentProduct = productData;
    } else if (window.salla?.product?.get) {
      try {
        this.currentProduct = await window.salla.product.get(productId);
      } catch (error) {
        console.error('Failed to fetch product:', error);
        return;
      }
    } else {
      // Fallback: get from DOM if available
      this.currentProduct = this.getProductFromDOM(productId);
    }

    if (!this.currentProduct) {
      console.error('Product not found');
      return;
    }

    this.renderProduct();
    this.overlay.classList.add('active');
    GourmetUtils.lockBodyScroll();
  }

  close() {
    this.overlay.classList.remove('active');
    GourmetUtils.unlockBodyScroll();
    
    // Reset after animation
    setTimeout(() => {
      this.currentProduct = null;
      this.selectedOptions = {};
      this.quantity = 1;
    }, 300);
  }

  isOpen() {
    return this.overlay?.classList.contains('active');
  }

  getProductFromDOM(productId) {
    const card = document.querySelector(`[data-product-id="${productId}"]`);
    if (!card) return null;

    return {
      id: productId,
      name: card.querySelector('.product-name')?.textContent,
      price: parseFloat(card.dataset.price) || 0,
      image: card.querySelector('img')?.src,
      description: card.querySelector('.product-description')?.textContent
    };
  }

  renderProduct() {
    const p = this.currentProduct;

    // Basic info
    document.getElementById('modal-product-image').src = p.image || '';
    document.getElementById('modal-product-image').alt = p.name || '';
    document.getElementById('modal-product-name').textContent = p.name || '';
    document.getElementById('modal-product-price').textContent = 
      GourmetUtils.formatPrice(p.price);
    document.getElementById('modal-product-description').textContent = 
      p.description || '';

    // Meta badges
    const metaContainer = document.getElementById('modal-product-meta');
    metaContainer.innerHTML = '';
    
    if (p.calories) {
      metaContainer.innerHTML += `<span class="badge badge-outline">${p.calories} cal</span>`;
    }
    if (p.tags?.length) {
      p.tags.forEach(tag => {
        metaContainer.innerHTML += `<span class="badge badge-primary">${tag}</span>`;
      });
    }

    // Add-ons
    const addonsSection = document.getElementById('modal-addons');
    const addonsList = document.getElementById('modal-addons-list');
    
    if (p.addons?.length) {
      addonsSection.classList.remove('hidden');
      addonsList.innerHTML = p.addons.map(addon => `
        <label class="modal-option-item">
          <input type="checkbox" data-addon value="${addon.id}" data-price="${addon.price}">
          <span class="option-check"></span>
          <span class="option-info">
            <span class="option-name">${addon.name}</span>
            <span class="option-price">+${GourmetUtils.formatPrice(addon.price)}</span>
          </span>
        </label>
      `).join('');
    } else {
      addonsSection.classList.add('hidden');
    }

    // Options
    const optionsSection = document.getElementById('modal-options');
    const optionsList = document.getElementById('modal-options-list');
    
    if (p.options?.length) {
      optionsSection.classList.remove('hidden');
      optionsList.innerHTML = p.options.map(option => `
        <div class="modal-option-group">
          <p class="option-group-label">${option.name}</p>
          <div class="option-group-choices">
            ${option.values.map((value, idx) => `
              <label class="modal-option-chip">
                <input type="radio" name="option-${option.id}" data-option value="${value.id}" data-price="${value.price || 0}" ${idx === 0 ? 'checked' : ''}>
                <span>${value.name}</span>
              </label>
            `).join('')}
          </div>
        </div>
      `).join('');
    } else {
      optionsSection.classList.add('hidden');
    }

    // Reset quantity and update total
    this.updateQuantityDisplay();
    this.updateTotal();
  }

  updateQuantity(change) {
    this.quantity = Math.max(1, this.quantity + change);
    this.updateQuantityDisplay();
    this.updateTotal();
  }

  updateQuantityDisplay() {
    const qtyEl = document.getElementById('modal-quantity');
    if (qtyEl) {
      qtyEl.textContent = this.quantity;
      qtyEl.classList.add('changing');
      setTimeout(() => qtyEl.classList.remove('changing'), 300);
    }
  }

  updateTotal() {
    if (!this.currentProduct) return;

    let total = this.currentProduct.price * this.quantity;

    // Add selected addons
    this.modal?.querySelectorAll('[data-addon]:checked').forEach(addon => {
      total += parseFloat(addon.dataset.price) * this.quantity;
    });

    // Add selected options
    this.modal?.querySelectorAll('[data-option]:checked').forEach(option => {
      total += parseFloat(option.dataset.price) * this.quantity;
    });

    const totalEl = document.getElementById('modal-total-price');
    if (totalEl) {
      totalEl.textContent = GourmetUtils.formatPrice(total);
    }
  }

  async addToCart() {
    if (!this.currentProduct) return;

    const btn = document.getElementById('modal-add-btn');
    const originalText = btn.innerHTML;
    
    // Show loading state
    btn.disabled = true;
    btn.innerHTML = '<span class="loading-spinner"></span>';

    // Collect options
    const options = {};
    this.modal?.querySelectorAll('[data-option]:checked').forEach(opt => {
      options[opt.name] = opt.value;
    });

    // Collect addons
    const addons = [];
    this.modal?.querySelectorAll('[data-addon]:checked').forEach(addon => {
      addons.push(addon.value);
    });

    // Special instructions
    const instructions = document.getElementById('modal-instructions')?.value;

    const cartItem = {
      id: this.currentProduct.id,
      name: this.currentProduct.name,
      price: this.currentProduct.price,
      image: this.currentProduct.image,
      quantity: this.quantity,
      options: options,
      addons: addons,
      instructions: instructions
    };

    try {
      // Add to cart via GourmetCart instance
      if (window.gourmetCart) {
        await window.gourmetCart.addItem(cartItem, this.quantity, options);
      }

      this.close();
      
      // Open cart drawer after short delay
      setTimeout(() => {
        window.gourmetCart?.open();
      }, 300);

    } catch (error) {
      console.error('Failed to add to cart:', error);
      GourmetUtils.showToast('Failed to add item', 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  }
}

// Initialize modal
document.addEventListener('DOMContentLoaded', () => {
  window.productModal = new ProductModal();
});
