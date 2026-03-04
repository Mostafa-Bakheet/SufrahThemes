/**
 * GOURMET THEME - Combo Builder Module
 * Create meal combos with main, side, and drink
 */

class ComboBuilder {
  constructor() {
    this.combo = {
      main: null,
      side: null,
      drink: null
    };
    this.comboPrice = 0;
    this.discount = 0;
    
    this.init();
  }

  init() {
    this.bindEvents();
  }

  bindEvents() {
    // Combo slot selection
    document.addEventListener('click', (e) => {
      const slot = e.target.closest('[data-combo-slot]');
      if (slot) {
        const slotType = slot.dataset.comboSlot;
        this.openSelector(slotType);
      }

      // Select item for combo slot
      const item = e.target.closest('[data-combo-item]');
      if (item) {
        const type = item.dataset.comboItem;
        const productData = JSON.parse(item.dataset.product);
        this.selectItem(type, productData);
      }

      // Remove from slot
      const removeBtn = e.target.closest('[data-combo-remove]');
      if (removeBtn) {
        const type = removeBtn.dataset.comboRemove;
        this.removeItem(type);
      }
    });

    // Add combo to cart
    const addComboBtn = document.querySelector('[data-add-combo]');
    if (addComboBtn) {
      addComboBtn.addEventListener('click', () => this.addComboToCart());
    }

    // Reset combo
    const resetBtn = document.querySelector('[data-reset-combo]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetCombo());
    }
  }

  openSelector(slotType) {
    // Open product selector modal for combo slot
    const event = new CustomEvent('combo:openSelector', { 
      detail: { slotType } 
    });
    document.dispatchEvent(event);
  }

  selectItem(type, product) {
    this.combo[type] = product;
    this.updateUI();
    this.calculateTotal();

    // Dispatch event for other components
    document.dispatchEvent(new CustomEvent('combo:itemSelected', {
      detail: { type, product }
    }));
  }

  removeItem(type) {
    this.combo[type] = null;
    this.updateUI();
    this.calculateTotal();

    document.dispatchEvent(new CustomEvent('combo:itemRemoved', {
      detail: { type }
    }));
  }

  updateUI() {
    // Update each slot
    ['main', 'side', 'drink'].forEach(type => {
      const slotEl = document.querySelector(`[data-combo-slot="${type}"]`);
      const item = this.combo[type];

      if (slotEl) {
        if (item) {
          slotEl.innerHTML = `
            <div class="combo-slot-filled">
              <img src="${item.image}" alt="${item.name}">
              <div class="combo-slot-info">
                <p class="combo-slot-name">${item.name}</p>
                <p class="combo-slot-price">${GourmetUtils.formatPrice(item.price)}</p>
              </div>
              <button class="combo-slot-remove" data-combo-remove="${type}" aria-label="Remove">
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path d="M4 4l8 8m0-8l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          `;
          slotEl.classList.add('filled');
        } else {
          slotEl.innerHTML = `
            <div class="combo-slot-empty">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                ${this.getSlotIcon(type)}
              </svg>
              <span>Choose ${type}</span>
            </div>
          `;
          slotEl.classList.remove('filled');
        }
      }
    });

    // Update progress
    const filledCount = Object.values(this.combo).filter(i => i !== null).length;
    const progressEl = document.querySelector('[data-combo-progress]');
    if (progressEl) {
      const percentage = (filledCount / 3) * 100;
      progressEl.style.width = `${percentage}%`;
    }

    // Update button state
    const addBtn = document.querySelector('[data-add-combo]');
    if (addBtn) {
      const isComplete = filledCount === 3;
      addBtn.disabled = !isComplete;
      addBtn.style.opacity = isComplete ? '1' : '0.5';
    }
  }

  getSlotIcon(type) {
    const icons = {
      main: '<path d="M12 2a10 10 0 1010 10H12V2z"/><path d="M12 2a10 10 0 00-10 10h10V2z"/><circle cx="12" cy="12" r="3"/>',
      side: '<path d="M4 4h16v16H4z"/><path d="M9 9h6v6H9z"/>',
      drink: '<path d="M7 3h10l-2 18H9L7 3z"/><path d="M9 7h8"/>'
    };
    return icons[type] || '';
  }

  calculateTotal() {
    let total = 0;
    let originalTotal = 0;

    Object.values(this.combo).forEach(item => {
      if (item) {
        total += item.price;
        originalTotal += item.originalPrice || item.price;
      }
    });

    this.comboPrice = total;
    this.discount = originalTotal - total;

    // Update display
    const totalEl = document.querySelector('[data-combo-total]');
    const originalEl = document.querySelector('[data-combo-original]');
    const discountEl = document.querySelector('[data-combo-savings]');

    if (totalEl) totalEl.textContent = GourmetUtils.formatPrice(this.comboPrice);
    if (originalEl) originalEl.textContent = GourmetUtils.formatPrice(originalTotal);
    if (discountEl) {
      discountEl.textContent = `Save ${GourmetUtils.formatPrice(this.discount)}`;
      discountEl.style.display = this.discount > 0 ? 'block' : 'none';
    }
  }

  addComboToCart() {
    const isComplete = Object.values(this.combo).every(item => item !== null);
    if (!isComplete) {
      GourmetUtils.showToast('Please complete your combo', 'error');
      return;
    }

    const comboItem = {
      id: `combo-${Date.now()}`,
      name: 'Custom Combo',
      price: this.comboPrice,
      image: this.combo.main.image,
      quantity: 1,
      isCombo: true,
      comboItems: Object.values(this.combo).map(item => ({
        id: item.id,
        name: item.name,
        price: item.price
      }))
    };

    // Add to cart
    if (window.gourmetCart) {
      window.gourmetCart.addItem(comboItem);
    }

    GourmetUtils.showToast('Combo added to cart!', 'success');
    this.resetCombo();
  }

  resetCombo() {
    this.combo = { main: null, side: null, drink: null };
    this.comboPrice = 0;
    this.discount = 0;
    this.updateUI();
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  window.comboBuilder = new ComboBuilder();
});
