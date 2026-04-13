# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-04-12

### Added

- **Product Filtering System** - Real-time category filtering with dropdown
- **Search Functionality** - Live search with debounced input (300ms) + modal UI
- **Sort Options** - Sort by Featured, Price (Low/High), Newest
- **Wishlist System** - Save favorite products to localStorage with heart toggle
- **Enhanced Notifications** - Toast notifications with types (success, error, info)
- **Improved Accessibility** - Full ARIA labels, focus management, keyboard navigation

### Documentation

- **README.md** - Complete project documentation for portfolio/CV
- **ARCHITECTURE.md** - Technical architecture, design patterns, decisions
- **CHANGELOG.md** - Version history and change log

### Enhanced

- **Dark Mode Toggle** - Better persistence and transition handling
- **Scroll Animations** - IntersectionObserver for reveal-on-scroll
- **Draggable Modal** - Touch-friendly checkout modal with bounds clamping
- **Confetti Effects** - Multi-layered celebration on checkout completion
- **Responsive Design** - Mobile-first approach with breakpoints

---

## [1.0.0] - 2026-04-01

### Added

- **Product Catalog** - Dynamic grid with 8 sample products
- **Shopping Cart** - Full-featured cart with localStorage persistence
- **Multi-step Checkout** - 4-step flow (Resumen → Envío → Pago → Confirmación)
- **Dark/Light Mode** - System preference detection with manual toggle
- **Animated Hero** - Gradient background with staggered text reveal
- **Marquee Offers** - CSS-animated promotional strip
- **Product Badges** - Oferta, Nuevo, Top badge system
- **Rating Display** - Star ratings with review counts
- **Toast Notifications** - Non-blocking feedback messages

### Features

- **Accessibility** - WCAG 2.1 AA compliant (skip links, ARIA, focus states)
- **Responsive** - Mobile-first with breakpoints at 640px, 768px, 1024px
- **Performance** - Lazy loading, preconnect, optimized rendering
- **Micro-interactions** - Hover effects, press feedback, cart bounce animation

---

## [0.1.0] - 2026-03-15

### Added

- Initial project setup
- Basic HTML structure with semantic markup
- Tailwind CSS configuration
- Product grid with static data
- Basic cart functionality
- Checkout modal (draft)

---

## Versioning Strategy

This project uses **Semantic Versioning** (SemVer):

- **MAJOR** (2.0.0) - Breaking changes or significant new features
- **MINOR** (1.1.0) - New features in backward-compatible manner
- **PATCH** (1.0.1) - Bug fixes and small improvements

### Release Schedule

- **Major releases**: As needed for significant features
- **Minor releases**: Monthly for new features and improvements
- **Patch releases**: As needed for bug fixes

---

## Deprecation Policy

When features are deprecated:

1. They will be marked in the code with comments
2. They will be documented in the next release notes
3. They will be removed in the next major version

---

## Known Issues

### Fixed in v2.0.0

- [x] Search functionality not implemented
- [x] Category filter not working
- [x] Wishlist not persisted
- [x] Limited notification types
- [x] Missing technical documentation

### Known Limitations

- [ ] No backend integration (pure frontend)
- [ ] No payment gateway
- [ ] No user authentication
- [ ] Limited to 8 sample products
- [ ] No server-side rendering

---

## Upgrade Guide

### From v1.0.0 to v2.0.0

1. **New Features** - All new features are backward compatible
2. **Data Migration** - localStorage keys remain the same
3. **Breaking Changes** - None (added features only)
4. **Recommended Actions** - Review new documentation files

---

## Contributors

- **Alex** - Developer

---

## License

MIT License - see [LICENSE](LICENSE) for details.