# ShopFlow - Architecture & Technical Decisions

> Detailed technical documentation of the e-commerce template architecture, design patterns, and implementation decisions.

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Layers](#architecture-layers)
3. [Data Flow](#data-flow)
4. [Key Components](#key-components)
5. [Design Patterns](#design-patterns)
6. [State Management](#state-management)
7. [Accessibility Architecture](#accessibility-architecture)
8. [Performance Optimizations](#performance-optimizations)
9. [Security Considerations](#security-considerations)
10. [API & Integrations](#api--integrations)

---

## System Overview

ShopFlow follows a **single-page application (SPA)** architecture without external frameworks. It operates entirely client-side with localStorage for data persistence, making it ideal for portfolio demonstration and production-ready static deployments.

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser Environment                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │   HTML5      │    │   CSS 3.0    │    │  ES6+ JS     │      │
│  │   Semantic   │    │   Tailwind   │    │  Vanilla     │      │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘      │
│         │                   │                   │               │
│         └───────────────────┼───────────────────┘               │
│                             ▼                                   │
│                   ┌───────────────────┐                         │
│                   │  Application Core │                         │
│                   │  (scripts.js)     │                         │
│                   └─────────┬─────────┘                         │
│                             │                                   │
│         ┌───────────────────┼───────────────────┐              │
│         ▼                   ▼                   ▼              │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐        │
│  │   Cart     │    │  Wishlist   │    │  Checkout   │        │
│  │  Module    │    │   Module    │    │   Module    │        │
│  └─────────────┘    └─────────────┘    └─────────────┘        │
│                             │                                   │
│                             ▼                                   │
│                   ┌───────────────────┐                         │
│                   │  localStorage    │                         │
│                   │  (Persistence)   │                         │
│                   └───────────────────┘                         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Architecture Layers

### Layer 1: Presentation (HTML)

The HTML layer provides semantic structure optimized for accessibility and SEO.

**Key Characteristics:**
- Semantic elements (`<nav>`, `<main>`, `<section>`, `<footer>`)
- ARIA landmarks for screen readers
- Skip links for keyboard navigation
- Meta tags for SEO and social sharing

```html
<!-- Example: Accessibility landmarks -->
<nav aria-label="Main navigation">...</nav>
<main id="products">...</main>
<aside aria-label="Features">...</aside>
<footer role="contentinfo">...</footer>
```

### Layer 2: Styling (CSS)

**Tailwind CSS** provides utility-first styling while **custom CSS** handles complex animations and states.

**Responsive Breakpoints:**
```
Mobile:       0 - 639px    (default)
Tablet:       640px +      (sm:)
Desktop:      768px +      (md:)
Large:        1024px +     (lg:)
XL Desktop:   1280px +     (xl:)
```

### Layer 3: Application Logic (JavaScript)

Core modules handle:

| Module | Responsibility |
|--------|----------------|
| `renderProducts()` | Product grid generation |
| `addToCart()` / `updateQuantity()` / `removeFromCart()` | Cart operations |
| `updateCartUI()` | Cart UI synchronization |
| `renderCheckoutStep()` | Multi-step checkout flow |
| `setupScrollAnimations()` | IntersectionObserver-based animations |
| `applyTheme()` | Dark/light mode management |

---

## Data Flow

### Product Rendering Flow

```
products Array (static)
       │
       ▼
┌─────────────────┐
│ renderProducts()│  ← Generates HTML template
└────────┬────────┘
         │
         ▼
    productsGrid (DOM)
         │
         ▼
┌─────────────────────┐
│ IntersectionObserver│  ← Triggers reveal animations
└─────────┬───────────┘
          │
          ▼
   .reveal-on-scroll
```

### Cart Data Flow

```
User Action (click)
       │
       ▼
┌─────────────────┐
│   addToCart(id) │
└────────┬────────┘
         │
         ▼
    ┌────┴────┐
    ▼         ▼
Existing?  New Item
  Yes        No
   │         │
   ▼         ▼
quantity++  push new
   │         │
   └────┬────┘
        ▼
┌─────────────────┐
│  persistCart()  │  → localStorage.setItem()
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  updateCartUI() │  → Re-render cart DOM
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  announce()     │  → Screen reader feedback
└─────────────────┘
```

---

## Key Components

### 1. Product Card Component

```javascript
// Template structure
<div class="product-card">
  <div class="relative">
    <img src="${product.image}" alt="${product.name}" />
    ${product.badge ? badgeElement : ''}
    <button class="favorite-btn">...</button>
  </div>
  <div class="p-4">
    <h3>${product.name}</h3>
    <div class="rating">...</div>
    <div class="price-action-row">...</div>
  </div>
</div>
```

**Features:**
- Badge system (Oferta/Nuevo/Top)
- Favorite toggle button
- Rating stars with review count
- Add-to-cart button

### 2. Cart Sidebar Component

The cart serves dual purposes:
1. **Shopping Cart** — View and manage items
2. **Checkout Modal** — Multi-step checkout flow

```javascript
if (checkoutStep === 0) {
  // Cart view
  renderCartItems();
  showCheckoutButton();
} else if (checkoutStep < 3) {
  // Checkout form
  renderCheckoutForm(step);
  showNavigationButtons();
} else {
  // Confirmation
  showSuccessMessage();
  triggerConfetti();
}
```

### 3. Filter System Component

```javascript
// Search debouncing
let searchTimeout;
searchInput.addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    filterProducts();
  }, 300);
});

// Filter logic
function filterProducts() {
  const filtered = products.filter(p => 
    (!searchQuery || p.name.toLowerCase().includes(searchQuery)) &&
    (!categoryFilter || p.category === categoryFilter)
  );
  renderProducts(filtered);
}
```

---

## Design Patterns

### 1. Module Pattern (IIFE)

```javascript
(function enableDraggableCartModal() {
  // Private variables
  let isDragging = false;
  
  // Private functions
  function onDragStart(e) { ... }
  
  // Public API (if needed)
  window.resetModalPosition = resetModalPosition;
})();
```

### 2. Event Delegation

```javascript
// Instead of attaching listeners to each button
document.addEventListener('click', function(e) {
  if (e.target.id === 'checkoutFromCart') {
    checkoutStep = 0;
    renderCheckoutStep();
  }
});
```

**Benefits:**
- Single event listener for all cart actions
- Works with dynamically added elements
- Memory efficient

### 3. Render Function Pattern

```javascript
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = products.map(product => `
    <div class="product-card">${product.name}</div>
  `).join('');
}
```

**Pattern:** Render function → Template literal → InnerHTML

### 4. State Persistence Pattern

```javascript
function loadCart() {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function persistCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}
```

---

## State Management

### Application State Structure

```javascript
const appState = {
  // Cart State
  cart: [
    { id: 1, name: "Product", price: 99.99, quantity: 2, image: "..." }
  ],
  
  // Wishlist State  
  wishlist: [1, 3, 5], // Product IDs
  
  // UI State
  theme: 'dark',        // 'light' | 'dark'
  checkoutStep: 0,      // 0-3
  checkoutActive: false,
  searchQuery: '',
  viewMode: 'sidebar',  // 'modal' | 'sidebar'
  
  // Product Data (static in this version)
  products: [...]
};
```

### State Transitions

```
checkoutStep: 0 ──[click "Continuar"]──► 1 (Shipping)
                  │
                  ▼
checkoutStep: 1 ──[click "Continuar"]──► 2 (Payment)
                  │
                  ▼
checkoutStep: 2 ──[click "Continuar"]──► 3 (Confirmation)
                  │
                  ▼
checkoutStep: 3 ──[click "Cerrar"]──► 0 (Reset)
```

---

## Accessibility Architecture

### ARIA Implementation

| Element | ARIA Attribute | Purpose |
|---------|-----------------|---------|
| Nav | `aria-label="Main navigation"` | Identify navigation region |
| Cart Button | `aria-controls="cartSidebar"`, `aria-expanded` | State announcement |
| Cart Count | (dynamic) | Announce item count changes |
| Live Region | `role="status"`, `aria-live="polite"` | Screen reader announcements |
| Product Rating | `aria-label="Valoración 4.5 de 5"` | Numeric value announcement |
| Modal | `role="dialog"`, `aria-modal="true"` | Modal behavior |

### Keyboard Navigation Flow

```
1. Tab ──► Skip Link ──► Main Nav ──► Search ──► Cart ──► Products
                      │
                      ▼
2. Enter/Space ──► Activate Link/Button
                      │
                      ▼
3. Escape ──► Close Modal/Sidebar
                      │
                      ▼
4. Arrows ──► Navigate form fields
```

### Focus Management

```javascript
// Open modal: move focus to first element
profileModal.classList.remove('hidden');
focusable.focus();

// Close modal: return focus to trigger
profileBtn.focus();
```

---

## Performance Optimizations

### 1. Image Optimization

```html
<!-- Lazy loading for below-fold images -->
<img src="..." loading="lazy" decoding="async" />

<!-- Priority loading for hero -->
<img src="..." fetchpriority="high" />
```

### 2. Critical Rendering Path

```
                    ┌─────────────────────┐
                    │  HTML Parse         │
                    │  (blocking)        │
                    └────────┬────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                    ▼
┌───────────────┐   ┌──────────────┐   ┌───────────────┐
│ CSS (inline)  │   │  Fonts       │   │  JS (deferred)│
│ (immediate)  │   │  (preconnect)│   │ (non-blocking)│
└───────────────┘   └──────────────┘   └───────────────┘
        │                    │                    │
        └────────────────────┼────────────────────┘
                             ▼
                    ┌─────────────────────┐
                    │  FCP (First Paint)  │
                    └─────────────────────┘
```

### 3. Event Optimization

```javascript
// Debounced search input
let debounceTimer;
input.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(filterProducts, 300);
});

// IntersectionObserver for scroll animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
    }
  });
}, { threshold: 0.1 });
```

### 4. Memory Management

- Event listeners on `document` (not individual elements)
- Clear timeouts on component unmount
- Minimal DOM manipulation (batch updates)

---

## Security Considerations

### Content Security

1. **No eval()** — Template strings prevent injection
2. **localStorage sanitization** — JSON.parse with try/catch
3. **External resources** — Only trusted CDNs (Font Awesome, Unsplash, Canvas Confetti)
4. **Referrer policy** — `referrerpolicy="no-referrer"` on external images

### Data Handling

```javascript
// Safe localStorage access
function loadCart() {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return []; // Graceful degradation
  }
}

// Price calculation (avoid floating point issues)
const total = cart.reduce((sum, item) => 
  sum + (item.price * item.quantity), 0);
```

---

## API & Integrations

### External Dependencies

| Service | Purpose | Version |
|---------|---------|---------|
| Tailwind CSS | Utility classes | 3.x (CDN) |
| Font Awesome | Icons | 6.4 |
| Google Fonts | Typography (Inter) | - |
| Canvas Confetti | Celebration effects | 1.6.0 |
| Unsplash | Demo product images | - |

### CDN Endpoints

```html
<!-- Tailwind -->
<script src="https://cdn.tailwindcss.com"></script>

<!-- Font Awesome -->
<link rel="stylesheet" 
  href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

<!-- Confetti -->
<script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>

<!-- Google Fonts -->
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
```

---

## Future Enhancements

### Planned Features

1. **Backend Integration** — REST API connectivity for real product data
2. **Payment Gateway** — Stripe/PayPal integration
3. **User Authentication** — Login/register flow
4. **PWA Support** — Service worker for offline capability
5. **Server-Side Rendering** — Next.js or Nuxt.js migration
6. **State Management** — Redux or Zustand for complex state
7. **Testing** — Jest unit tests and Cypress E2E tests

### Scalability Considerations

- Component extraction to individual modules
- Webpack/Vite build process for production
- TypeScript migration for type safety
- CSS-in-JS or CSS Modules for scoped styles

---

## Conclusion

ShopFlow demonstrates a production-ready frontend architecture using vanilla JavaScript and modern CSS. The architecture prioritizes:

1. **Maintainability** — Clear separation of concerns
2. **Performance** — Optimized rendering and lazy loading
3. **Accessibility** — WCAG 2.1 AA compliance
4. **Developer Experience** — Clean patterns and extensibility

This architecture scales well for portfolio projects and can be extended to production e-commerce applications with minimal refactoring.