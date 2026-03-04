/**
 * GOURMET THEME - Behavior Triggers Module
 * Micro-interactions and behavioral triggers
 */

class BehaviorTriggers {
  constructor() {
    this.scrollPosition = 0;
    this.headerScrolled = false;
    this.lastScrollY = window.scrollY;
    
    this.init();
  }

  init() {
    this.bindScrollEvents();
    this.bindHeaderEvents();
    this.bindCartTriggers();
    this.bindProductInteractions();
    this.bindCategoryNavigation();
    this.initStickyOrderBar();
  }

  bindScrollEvents() {
    // Header scroll effect
    const header = document.querySelector('.gourmet-header');
    
    const handleScroll = GourmetUtils.throttle(() => {
      const scrollY = window.scrollY;
      
      // Add/remove scrolled class
      if (scrollY > 50) {
        header?.classList.add('scrolled');
      } else {
        header?.classList.remove('scrolled');
      }

      // Update sticky order bar visibility
      this.updateStickyBar(scrollY);
      
      this.lastScrollY = scrollY;
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Initialize scroll reveal
    GourmetUtils.initScrollReveal();
    
    // Lazy load images
    GourmetUtils.lazyLoadImages();
  }

  bindHeaderEvents() {
    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('[data-mobile-menu]');
    const mobileNav = document.querySelector('[data-mobile-nav]');
    
    mobileMenuBtn?.addEventListener('click', () => {
      mobileNav?.classList.toggle('active');
      mobileMenuBtn.setAttribute('aria-expanded', 
        mobileNav?.classList.contains('active') || 'false'
      );
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const target = anchor.getAttribute('href');
        if (target && target !== '#') {
          e.preventDefault();
          GourmetUtils.smoothScrollTo(target);
        }
      });
    });
  }

  bindCartTriggers() {
    // Quick add buttons
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-add]');
      if (!btn) return;

      e.preventDefault();
      
      const productId = btn.dataset.productId;
      const productData = btn.dataset.product ? JSON.parse(btn.dataset.product) : null;
      
      // Button feedback
      btn.classList.add('btn-adding');
      const originalContent = btn.innerHTML;
      btn.innerHTML = '<span class="loading-spinner"></span>';

      // Add ripple effect
      GourmetUtils.addRipple(btn, e);

      // Add to cart
      setTimeout(async () => {
        if (window.gourmetCart && productData) {
          await window.gourmetCart.addItem(productData);
        }
        
        btn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path d="M3 9l4 4 8-8" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        `;
        
        setTimeout(() => {
          btn.classList.remove('btn-adding');
          btn.innerHTML = originalContent;
        }, 1500);
      }, 300);
    });
  }

  bindProductInteractions() {
    // Like/Favorite buttons
    document.addEventListener('click', (e) => {
      const likeBtn = e.target.closest('[data-like]');
      if (likeBtn) {
        e.preventDefault();
        likeBtn.classList.toggle('active');
        
        // Animate heart
        const svg = likeBtn.querySelector('svg');
        if (svg) {
          svg.style.animation = 'none';
          svg.offsetHeight; // Trigger reflow
          svg.style.animation = 'heartBeat 0.8s ease-in-out';
        }

        // Show toast
        const isLiked = likeBtn.classList.contains('active');
        GourmetUtils.showToast(
          isLiked ? 'Added to favorites' : 'Removed from favorites',
          'success'
        );
      }
    });

    // Product card hover interactions
    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.classList.add('hovered');
      });
      
      card.addEventListener('mouseleave', () => {
        card.classList.remove('hovered');
      });
    });
  }

  bindCategoryNavigation() {
    const categorySlider = document.querySelector('.category-track');
    const categoryItems = document.querySelectorAll('.category-btn');
    
    if (!categorySlider) return;

    // Smooth scroll to section on category click
    categoryItems.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetId = btn.dataset.target;
        if (targetId) {
          // Update active state
          categoryItems.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          
          // Scroll to section
          GourmetUtils.smoothScrollTo(`#${targetId}`);
        }
      });
    });

    // Update active category on scroll
    const sections = document.querySelectorAll('[data-category-section]');
    
    const updateActiveCategory = GourmetUtils.throttle(() => {
      const scrollPosition = window.scrollY + 150;

      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.dataset.categorySection;

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          categoryItems.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.target === sectionId) {
              btn.classList.add('active');
              
              // Scroll category into view
              btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
          });
        }
      });
    }, 100);

    window.addEventListener('scroll', updateActiveCategory, { passive: true });
  }

  initStickyOrderBar() {
    const stickyBar = document.querySelector('.sticky-order-bar');
    const cartCount = document.querySelector('[data-cart-count]');
    
    if (!stickyBar || !cartCount) return;

    // Update sticky bar based on scroll and cart state
    this.updateStickyBar(window.scrollY);
  }

  updateStickyBar(scrollY) {
    const stickyBar = document.querySelector('.sticky-order-bar');
    const cartCount = document.querySelector('[data-cart-count]');
    
    if (!stickyBar) return;

    const hasItems = cartCount && parseInt(cartCount.textContent) > 0;
    const scrolledEnough = scrollY > 400;
    const isCartVisible = document.getElementById('drawer-cart')?.classList.contains('active');

    if (hasItems && scrolledEnough && !isCartVisible && window.innerWidth < 768) {
      stickyBar.classList.add('visible');
    } else {
      stickyBar.classList.remove('visible');
    }
  }
}

// Initialize behavior triggers
document.addEventListener('DOMContentLoaded', () => {
  window.behaviorTriggers = new BehaviorTriggers();
});

// Handle upsell suggestions
class UpsellManager {
  constructor() {
    this.suggestions = [];
    this.init();
  }

  init() {
    this.bindUpsellTriggers();
  }

  bindUpsellTriggers() {
    // Show upsell when item added to cart
    document.addEventListener('cart:itemAdded', (e) => {
      const product = e.detail?.product;
      if (product) {
        this.showUpsell(product);
      }
    });
  }

  showUpsell(product) {
    // Get complementary products
    const complementary = this.getComplementaryProducts(product);
    
    if (complementary.length === 0) return;

    // Show upsell widget (implementation depends on UI)
    const upsellEvent = new CustomEvent('upsell:show', {
      detail: { product, suggestions: complementary }
    });
    document.dispatchEvent(upsellEvent);
  }

  getComplementaryProducts(product) {
    // This would typically come from an API or data attribute
    // For now, return based on category
    const pairings = {
      'burger': ['fries', 'drink', 'sauce'],
      'pizza': ['wings', 'drink', 'dip'],
      'main': ['side', 'drink', 'dessert'],
      'sandwich': ['chips', 'drink'],
      'salad': ['soup', 'bread', 'drink']
    };

    const category = product.category?.toLowerCase() || 'main';
    return pairings[category] || ['drink', 'dessert'];
  }
}

// Initialize upsell manager
document.addEventListener('DOMContentLoaded', () => {
  window.upsellManager = new UpsellManager();
});
