# Gourmet - Premium Restaurant Theme for Salla

A cinematic, conversion-focused restaurant ordering experience for the Salla Twilight Engine.

## 🍽️ Overview

Gourmet is a production-ready premium restaurant theme optimized for:
- Restaurants & Fine Dining
- Cafes & Coffee Shops
- Cloud Kitchens
- Food Delivery Services
- Seasonal Menus (Ramadan, Special Offers)

## ✨ Key Features

### User Experience
- **Cinematic Hero Section** - Full-screen immersive introduction
- **Sticky Category Navigation** - Smooth horizontal scrolling with active state
- **Quick Add Product Cards** - One-click add to cart with animations
- **Slide-in Drawer Cart** - Real-time cart updates without page reload
- **Product Modal** - View details, ingredients, and add-ons without leaving page
- **Combo Builder** - Create custom meal combos with real-time savings
- **Smart Upsell Widget** - Contextual product recommendations
- **Sticky Mobile Order Bar** - Always-visible cart access on mobile
- **Scroll Reveal Animations** - Elements animate as they enter viewport

### Technical Features
- **Vanilla JavaScript ES6** - No external frameworks required
- **Twig Templates** - Modular, reusable components
- **CSS Custom Properties** - Easy theming with design tokens
- **Intersection Observer** - Performance-optimized scroll animations
- **Lazy Loading** - Images load only when needed
- **RTL Support** - Full Arabic language support
- **Reduced Motion Support** - Respects user preferences

## 📁 Theme Structure

```
restaurant-theme/
├── layouts/
│   └── base.twig              # Main layout template
├── pages/
│   └── home.twig              # Homepage composition
├── components/
│   ├── header.twig            # Fixed header with navigation
│   ├── footer.twig            # Footer with links and info
│   ├── hero.twig              # Cinematic hero section
│   ├── category-slider.twig   # Sticky category navigation
│   ├── product-card.twig      # Reusable product card
│   ├── drawer-cart.twig       # Slide-in cart panel
│   ├── combo-builder.twig     # Meal combo creator
│   ├── chef-story.twig        # Restaurant story section
│   ├── testimonials.twig      # Customer reviews
│   ├── upsell-widget.twig     # Smart recommendations
│   └── sticky-order-bar.twig  # Mobile cart bar
├── assets/
│   ├── css/
│   │   ├── main.css           # Core styles & utilities
│   │   └── animations.css     # Animation system
│   └── js/
│       ├── utils.js           # Helper functions
│       ├── drawer-cart.js     # Cart module
│       ├── product-modal.js   # Quick view modal
│       ├── combo-builder.js   # Combo builder logic
│       ├── behavior-triggers.js # Micro-interactions
│       └── app.js             # Main application
├── locales/
│   ├── en.json                # English translations
│   └── ar.json                # Arabic translations
└── theme.json                 # Theme configuration
```

## 🚀 Installation

1. Upload the theme files to your Salla store
2. Activate the theme in your admin panel
3. Configure theme settings via `theme.json`
4. Customize colors, typography, and features

## ⚙️ Configuration

Edit `theme.json` to customize:

```json
{
  "settings": {
    "colors": {
      "primary": "#FF6B35",
      "secondary": "#2C3E50",
      "accent": "#F7C948"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "bodyFont": "Inter"
    },
    "features": {
      "enableQuickAdd": true,
      "enableDrawerCart": true,
      "enableComboBuilder": true,
      "enableStickyOrderBar": true
    }
  }
}
```

## 🎨 Customization

### Colors
CSS custom properties in `main.css`:
```css
:root {
  --gourmet-primary: #FF6B35;
  --gourmet-secondary: #2C3E50;
  --gourmet-accent: #F7C948;
  /* ... */
}
```

### Translations
Edit locale files in `/locales/`:
- `en.json` - English
- `ar.json` - Arabic

## 🔄 Salla Integration

The theme uses Salla Twilight Engine APIs:

```twig
{# Access store data #}
{{ store.name }}
{{ store.description }}
{{ store.logo }}

{# Products #}
{{ product.name }}
{{ product.price | format_price }}
{{ product.image }}

{# Cart #}
{{ cart.items }}
{{ cart.total | format_price }}
```

## 📱 Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## ⚡ Performance

- Vanilla JS (no framework overhead)
- Lazy loaded images
- CSS animations (GPU accelerated)
- Intersection Observer for efficient scroll tracking
- Minimal DOM manipulations

## ♿ Accessibility

- Semantic HTML5
- ARIA labels and roles
- Keyboard navigation support
- Focus indicators
- Reduced motion support
- RTL text direction

## 🌐 Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 📝 Development

### Adding a New Component

1. Create `.twig` file in `/components/`
2. Add styles in component or `main.css`
3. Add JS in `/assets/js/`
4. Include in parent template

### Best Practices

- Use BEM naming for CSS classes
- Follow Twig coding standards
- Test RTL layout
- Verify accessibility
- Optimize images

## 📄 License

Copyright © 2024. Premium Restaurant Theme for Salla.

## 🆘 Support

For issues and feature requests, please contact the theme author.

---

**Built with ❤️ for Salla Twilight Engine**
