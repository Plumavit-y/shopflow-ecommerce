// ShopFlow E-commerce Template JS
// Handles product rendering, cart logic, and UI interactions
const CART_STORAGE_KEY = 'shopflow-cart';

function formatPrice(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(value);
}

function announce(message) {
  const liveRegion = document.getElementById('liveRegion');
  if (!liveRegion) return;
  liveRegion.textContent = '';
  window.requestAnimationFrame(() => { liveRegion.textContent = message; });
}

function showShimmer() {
  const grid = document.getElementById('productsGrid');
  const tmpl = document.getElementById('shimmerTemplate');
  if (tmpl && grid) {
    grid.innerHTML = tmpl.innerHTML;
  }
}

function hideShimmerAndRenderProducts() {
  renderProducts();
}

// Sample products data with categories
const products = [
    { id: 1, name: "Wireless Headphones", price: 129.99, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300", rating: 4.5, reviews: 128, badge: 'Oferta', category: 'electronics' },
    { id: 2, name: "Smart Watch Pro", price: 299.99, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300", rating: 4.8, reviews: 256, badge: 'Top', category: 'electronics' },
    { id: 3, name: "Laptop Stand", price: 49.99, image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300", rating: 4.3, reviews: 89, category: 'electronics' },
    { id: 4, name: "Mechanical Keyboard", price: 149.99, image: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=300", rating: 4.7, reviews: 312, badge: 'Nuevo', category: 'electronics' },
    { id: 5, name: "USB-C Hub", price: 59.99, image: "https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?w=300", rating: 4.4, reviews: 67, category: 'electronics' },
    { id: 6, name: "Webcam HD", price: 89.99, image: "https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=300", rating: 4.2, reviews: 145, category: 'electronics' },
    { id: 7, name: "Desk Lamp LED", price: 39.99, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300", rating: 4.6, reviews: 201, category: 'home' },
    { id: 8, name: "Wireless Mouse", price: 29.99, image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300", rating: 4.5, reviews: 423, category: 'electronics' }
];

const WISHLIST_KEY = 'shopflow-wishlist';
let wishlist = [];
let currentCategory = 'all';
let sortBy = 'featured';
let searchQuery = '';

function loadWishlist() {
  try {
    const stored = localStorage.getItem(WISHLIST_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch { return []; }
}

function saveWishlist() {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
}

function toggleWishlist(productId) {
  const index = wishlist.indexOf(productId);
  const product = products.find(p => p.id === productId);
  if (index > -1) {
    wishlist.splice(index, 1);
    showNotification(`${product?.name || 'Product'} removed from wishlist`, 'info');
  } else {
    wishlist.push(productId);
    showNotification(`${product?.name || 'Product'} added to wishlist!`, 'success');
  }
  saveWishlist();
  updateWishlistUI();
  renderProducts();
}

function updateWishlistUI() {
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    const id = parseInt(btn.dataset.id);
    if (wishlist.includes(id)) {
      btn.innerHTML = '<i class="fas fa-heart text-red-500"></i>';
      btn.setAttribute('aria-label', 'Remove from wishlist');
    } else {
      btn.innerHTML = '<i class="far fa-heart text-gray-600 dark:text-gray-300"></i>';
      btn.setAttribute('aria-label', 'Add to wishlist');
    }
  });
}

function getFilteredProducts() {
  let filtered = [...products];
  
  if (searchQuery) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }
  
  if (currentCategory !== 'all') {
    filtered = filtered.filter(p => p.category === currentCategory);
  }
  
  switch (sortBy) {
    case 'price-low':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      filtered.sort((a, b) => (b.badge === 'Nuevo' ? 1 : 0) - (a.badge === 'Nuevo' ? 1 : 0));
      break;
  }
  
  return filtered;
}

function setupSearchAndFilters() {
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortSelect = document.querySelector('select');
  
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        searchQuery = e.target.value;
        renderProducts();
      }, 300);
    });
  }
  
  if (categoryFilter) {
    categoryFilter.addEventListener('change', (e) => {
      currentCategory = e.target.value;
      renderProducts();
    });
  }
  
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val.includes('Low')) sortBy = 'price-low';
      else if (val.includes('High')) sortBy = 'price-high';
      else if (val.includes('Newest')) sortBy = 'newest';
      else sortBy = 'featured';
      renderProducts();
    });
  }
}

function clearFilters() {
  searchQuery = '';
  currentCategory = 'all';
  sortBy = 'featured';
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  if (searchInput) searchInput.value = '';
  if (categoryFilter) categoryFilter.value = 'all';
  renderProducts();
}

function loadCart() {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(item => ({
      ...item,
      quantity: Math.max(1, Number(item.quantity) || 1)
    })).filter(item => item.id && item.price);
  } catch {
    return [];
  }
}

function persistCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error('No se pudo guardar el carrito', err);
  }
}

let cart = loadCart();

/**
 * Render all products in the grid
 */
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    const filtered = getFilteredProducts();
    
    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-search text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
                <p class="text-gray-500 dark:text-gray-400 text-lg">No products found</p>
                <button onclick="clearFilters()" class="mt-4 text-purple-600 hover:text-purple-700">Clear filters</button>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = filtered.map((product, index) => `
        <div class="product-card bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden reveal-on-scroll" style="transition-delay: ${index * 50}ms">
            <div class="relative">
    <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover" loading="lazy" decoding="async" referrerpolicy="no-referrer">
    ${product.badge ? `<span class="product-badge animate-badge-in" aria-label="${product.badge}">${product.badge}</span>` : ''}
    <button onclick="toggleWishlist(${product.id})" class="wishlist-btn absolute top-4 right-4 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600" type="button" data-id="${product.id}" aria-label="${wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}">
        ${wishlist.includes(product.id) ? '<i class="fas fa-heart text-red-500"></i>' : '<i class="far fa-heart text-gray-600 dark:text-gray-300"></i>'}
    </button>
</div>
            <div class="p-4">
                <h3 class="font-semibold text-gray-800 dark:text-gray-200 mb-2">${product.name}</h3>
                <div class="flex items-center mb-2" aria-label="Valoración ${product.rating} de 5">
                    <div class="flex text-yellow-400" aria-hidden="true">
                        ${'<i class="fas fa-star"></i>'.repeat(Math.floor(product.rating))}
                    </div>
                    <span class="text-gray-500 dark:text-gray-400 text-sm ml-2">(${product.reviews})</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-xl font-bold text-purple-600 dark:text-purple-400">${formatPrice(product.price)}</span>
                    <button onclick="addToCart(${product.id})" type="button" class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-800">
                        <i class="fas fa-cart-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    setupScrollAnimations();
}

/**
 * Add a product to the cart
 * @param {number} productId
 */
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    if (checkoutActive) {
      renderCheckoutStep();
      persistCart();
    } else {
      updateCartUI();
    }
    showNotification(`${product.name} added to cart!`);
}

/**
 * Update the cart UI (count, items, total)
 */
function updateCartUI() {
    persistCart();
    const cartCountEl = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartActionButton = document.getElementById('cartActionButton');
    const subtotalContainer = document.getElementById('cartSubtotalContainer');
    if (cartCountEl) {
        cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    }
    // No actualizar panel si estamos en modo checkout
    if (checkoutActive) return;
    if (!cartItems || !cartTotal || !cartActionButton || !subtotalContainer) return;
    
    if (cart.length === 0) {
        // Empty cart state: show message + icon only
        cartItems.innerHTML = `
            <div class="flex flex-col items-center justify-center h-full py-12">
                <div class="mb-6 text-6xl">
                    <i class="fas fa-shopping-bag text-gray-300 dark:text-gray-600"></i>
                </div>
                <h3 class="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">Tu carrito está vacío</h3>
                <p class="text-gray-500 dark:text-gray-400 text-center mb-6">Vuelve a la tienda y comienza a comprar</p>
                <button onclick="closeCartSidebar()" class="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 font-semibold">
                    Continúa Comprando
                </button>
            </div>
        `;
        // Hide subtotal and action button
        subtotalContainer.style.display = 'none';
        cartActionButton.innerHTML = '';
    } else {
        // Populated cart state: show items
        cartItems.innerHTML = cart.map(item => `
            <div class="flex items-center gap-4 mb-4 pb-4 border-b dark:border-gray-700">
                <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded" loading="lazy" decoding="async" referrerpolicy="no-referrer">
                <div class="flex-1">
                    <h4 class="font-semibold dark:text-gray-200">${item.name}</h4>
                     <p class="text-purple-600 dark:text-purple-400">${formatPrice(item.price)}</p>
                    <div class="flex items-center gap-2 mt-2">
                        <button onclick="updateQuantity(${item.id}, -1)" class="w-8 h-8 bg-gray-200 dark:bg-gray-700 dark:text-white rounded">-</button>
                        <span class="dark:text-gray-300">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)" class="w-8 h-8 bg-gray-200 dark:bg-gray-700 dark:text-white rounded">+</button>
                    </div>
                </div>
                <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 dark:hover:text-red-400">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
        
        // Show subtotal and checkout button
        subtotalContainer.style.display = 'block';
        cartActionButton.innerHTML = `<button id="checkoutFromCart" class="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 font-semibold">Checkout</button>`;
    }
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = formatPrice(total);
}

/**
 * Close cart sidebar
 */
function closeCartSidebar() {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar) {
      sidebar.classList.add('translate-x-full');
      sidebar.classList.remove('checkout-modal', 'checkout-sidebar');
    }
    checkoutActive = false;
    checkoutStep = 0;
    const cartBtn = document.getElementById('cartBtn');
    if (cartBtn) cartBtn.setAttribute('aria-expanded', 'false');
}

function openCartSidebar() {
  const sidebar = document.getElementById('cartSidebar');
  if (!sidebar) return;
  applyCheckoutViewMode();
  sidebar.classList.remove('translate-x-full');
  const cartBtn = document.getElementById('cartBtn');
  if (cartBtn) cartBtn.setAttribute('aria-expanded', 'true');
}

/**
 * Update the quantity of a cart item
 * @param {number} productId
 * @param {number} change
 */
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            if (checkoutActive) {
              renderCheckoutStep();
              persistCart();
            } else {
              updateCartUI();
            }
        }
    }
}

/**
 * Remove an item from the cart
 * @param {number} productId
 */
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    if (checkoutActive) {
      renderCheckoutStep();
      persistCart();
    } else {
      updateCartUI();
    }
}

/**
 * Show a notification message
 * @param {string} message
 * @param {string} type - 'success', 'error', 'info'
 */
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    const colors = { success: 'bg-green-500', error: 'bg-red-500', info: 'bg-blue-500' };
    notification.className = `notification fixed bottom-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center gap-2`;
    notification.innerHTML = `<i class="fas ${icons[type]}"></i><span>${message}</span>`;
    document.body.appendChild(notification);
    announce(message);
    setTimeout(() => notification.remove(), 3000);
}

// Cart sidebar open/close
const cartBtn = document.getElementById('cartBtn');
const closeCartBtn = document.getElementById('closeCart');

if (cartBtn) {
  cartBtn.addEventListener('click', () => {
      checkoutStep = 0;
      checkoutActive = false;
      openCartSidebar();
      updateCartUI();
  });
}

if (closeCartBtn) {
  closeCartBtn.addEventListener('click', () => {
      closeCartSidebar();
  });
}



// --- Draggable Modal for Cart ---
(function enableDraggableCartModal() {
  const sidebar = document.getElementById('cartSidebar');
  let isDragging = false;
  let startX = 0, startY = 0, origX = 0, origY = 0;
  let lastTouchId = null;

  function isModalMode() {
    return sidebar.classList.contains('checkout-modal');
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function getModalBounds() {
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const rect = sidebar.getBoundingClientRect();
    return {
      minX: 0,
      maxX: winW - rect.width,
      minY: 0,
      maxY: winH - rect.height
    };
  }

  function onDragStart(e) {
    if (!isModalMode()) return;
    isDragging = true;
    sidebar.style.transition = 'none';
    const rect = sidebar.getBoundingClientRect();
    if (e.type === 'touchstart') {
      const touch = e.touches[0];
      lastTouchId = touch.identifier;
      startX = touch.clientX - rect.left;
      startY = touch.clientY - rect.top;
    } else {
      startX = e.clientX - rect.left;
      startY = e.clientY - rect.top;
    }
    origX = rect.left;
    origY = rect.top;
    document.body.style.userSelect = 'none';
  }

  function onDragMove(e) {
    if (!isDragging) return;
    let clientX, clientY;
    if (e.type.startsWith('touch')) {
      const touch = Array.from(e.touches).find(t => t.identifier === lastTouchId) || e.touches[0];
      clientX = touch.clientX;
      clientY = touch.clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    let dx = clientX - origX;
    let dy = clientY - origY;
    const bounds = getModalBounds();
    let newX = clamp(clientX - startX, bounds.minX, bounds.maxX);
    let newY = clamp(clientY - startY, bounds.minY, bounds.maxY);
    sidebar.style.left = newX + 'px';
    sidebar.style.top = newY + 'px';
    sidebar.style.right = 'auto';
    sidebar.style.bottom = 'auto';
    sidebar.style.transform = '';
    sidebar.dataset.wasDragged = 'true';
  }

  function onDragEnd() {
    if (!isDragging) return;
    isDragging = false;
    sidebar.style.transition = '';
    document.body.style.userSelect = '';
  }

  // Only allow drag from the top bar (header)
  const header = sidebar.querySelector('.flex.justify-between');
  if (header) {
    header.style.cursor = 'move';
    header.addEventListener('mousedown', onDragStart);
    header.addEventListener('touchstart', onDragStart, { passive: false });
  }
  window.addEventListener('mousemove', onDragMove);
  window.addEventListener('touchmove', onDragMove, { passive: false });
  window.addEventListener('mouseup', onDragEnd);
  window.addEventListener('touchend', onDragEnd);

  // Reset modal position when switching modes or resizing
  function resetModalPosition() {
    if (!isModalMode()) {
      sidebar.style.left = '';
      sidebar.style.top = '';
      sidebar.style.right = '';
      sidebar.style.bottom = '';
      sidebar.style.transform = '';
    } else {
      // Solo centrar si no ha sido arrastrado
      if (!sidebar.dataset.wasDragged) {
        sidebar.style.left = '50%';
        sidebar.style.top = '50%';
        sidebar.style.transform = 'translate(-50%, -50%)';
      } else {
        sidebar.style.transform = '';
      }
    }
  }
  window.addEventListener('resize', resetModalPosition);
  const observer = new MutationObserver(resetModalPosition);
  observer.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
})();

// Initial render
showShimmer();
setTimeout(hideShimmerAndRenderProducts, 900);

// --- Checkout multipaso ---
let checkoutStep = 0; // 0: resumen, 1: envío, 2: pago, 3: confirmación
let checkoutActive = false; // Flag para saber si estamos en modo checkout

// --- Checkout view mode toggle ---
// 'modal' or 'sidebar'
function getCheckoutViewMode() {
  return localStorage.getItem('checkoutViewMode') || 'sidebar';
}
function setCheckoutViewMode(mode) {
  localStorage.setItem('checkoutViewMode', mode);
}

function applyCheckoutViewToggleUI() {
  const toggle = document.getElementById('checkoutViewToggle');
  if (!toggle) return;
  const mode = getCheckoutViewMode();
  toggle.checked = (mode === 'sidebar');
  toggle.setAttribute('aria-checked', toggle.checked);
  toggle.addEventListener('change', () => {
    setCheckoutViewMode(toggle.checked ? 'sidebar' : 'modal');
    if (checkoutActive) {
      renderCheckoutStep();
    } else {
      applyCheckoutViewMode();
    }
  });
}

function applyCheckoutViewMode() {
  const mode = getCheckoutViewMode();
  const sidebar = document.getElementById('cartSidebar');
  if (!sidebar) return;

  if (mode === 'modal') {
    sidebar.classList.add('checkout-modal');
    sidebar.classList.remove('checkout-sidebar');
  } else {
    sidebar.classList.remove('checkout-modal');
    sidebar.classList.add('checkout-sidebar');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applyCheckoutViewToggleUI();
  const sidebar = document.getElementById('cartSidebar');
  if (sidebar) sidebar.classList.add('translate-x-full');
  cart = loadCart();
  wishlist = loadWishlist();
  updateCartUI();
  setupScrollAnimations();
  setupSearchAndFilters();
  
  // Search Modal
  const searchToggle = document.getElementById('searchToggle');
  const searchModal = document.getElementById('searchModal');
  const closeSearchModal = document.getElementById('closeSearchModal');
  const searchInput = document.getElementById('searchInput');
  
  if (searchToggle && searchModal) {
    searchToggle.addEventListener('click', () => {
      searchModal.classList.remove('hidden');
      searchModal.classList.add('flex');
      if (searchInput) searchInput.focus();
    });
    
    const closeSearch = () => {
      searchModal.classList.add('hidden');
      searchModal.classList.remove('flex');
    };
    
    if (closeSearchModal) closeSearchModal.addEventListener('click', closeSearch);
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
  }

  // Dark Mode Toggle
  const darkToggle = document.getElementById('darkToggle');
  const themeIcon = darkToggle ? darkToggle.querySelector('i') : null;

  if (darkToggle && themeIcon) {
    const applyTheme = (theme) => {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
        darkToggle.setAttribute('aria-pressed', 'true');
      } else {
        document.documentElement.classList.remove('dark');
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
        darkToggle.setAttribute('aria-pressed', 'false');
      }
    };
  
    const toggleTheme = () => {
      const currentTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', newTheme);
      applyTheme(newTheme);
    };
  
    darkToggle.addEventListener('click', toggleTheme);
  
    const initialTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(initialTheme);
  }

  // Profile Modal
  const profileBtn = document.getElementById('profileBtn');
  const profileModal = document.getElementById('profileModal');
  const closeProfileModal = document.getElementById('closeProfileModal');

  if (profileBtn && profileModal && closeProfileModal) {
    const focusable = profileModal.querySelector('a, button');
    profileBtn.addEventListener('click', () => {
      profileModal.classList.remove('hidden');
      profileModal.classList.add('flex');
      profileBtn.setAttribute('aria-expanded', 'true');
      if (focusable) focusable.focus();
    });
  
    const closeProfile = () => {
      profileModal.classList.add('hidden');
      profileModal.classList.remove('flex');
      profileBtn.setAttribute('aria-expanded', 'false');
      profileBtn.focus();
    };

    closeProfileModal.addEventListener('click', closeProfile);
  
    profileModal.addEventListener('click', (e) => {
      if (e.target === profileModal) {
          closeProfile();
      }
    });
  }
});

function setupScrollAnimations() {
    const elements = document.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) {
      elements.forEach(el => el.classList.add('revealed'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(el => observer.observe(el));
}

function renderCheckoutStep() {
  if (cart.length === 0) {
    closeCartSidebar();
    updateCartUI();
    return;
  }
  checkoutActive = true; // Activar modo checkout
  applyCheckoutViewMode();
  const cartSidebar = document.getElementById('cartSidebar');
   if (!cartSidebar) return;
   cartSidebar.classList.remove('translate-x-full');
   const cartBtn = document.getElementById('cartBtn');
   if (cartBtn) cartBtn.setAttribute('aria-expanded', 'true');
  // Ensuring cartItems h4 has dark:text-white
  const currentCartItemsHtml = cart.map(item => `
    <div class="flex items-center gap-4 mb-2">
      <img src="${item.image}" alt="${item.name}" class="w-10 h-10 object-cover rounded">
      <div class="flex-1">
        <h4 class="font-semibold dark:text-white">${item.name}</h4>
        <span class="text-sm text-gray-500">x${item.quantity}</span>
      </div>
         <span class="font-bold text-purple-600 dark:text-purple-400">${formatPrice(item.price * item.quantity)}</span>
    </div>
  `).join('');
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  let contentHtml = '';
  let buttonHtml = '';
  
  if (checkoutStep === 0) {
    contentHtml = `
      <h2 class="text-2xl font-bold mb-4 dark:text-white">Resumen de compra</h2>
      <div class="mb-4">${currentCartItemsHtml}</div>
      <div class="flex justify-between font-semibold mb-6">
        <span class="dark:text-gray-300">Total:</span>
        <span class="text-xl text-purple-600 dark:text-purple-400">${formatPrice(total)}</span>
      </div>
    `;
    buttonHtml = `<button id="nextCheckout" class="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 font-semibold">Continuar</button>`;
  } else if (checkoutStep === 1) {
    contentHtml = `
      <h2 class="text-2xl font-bold mb-4 dark:text-white">Datos de envío</h2>
      <form id="shippingForm" class="space-y-4 mb-6">
        <input required name="name" type="text" placeholder="Nombre completo" class="w-full px-4 py-2 rounded border shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
        <input required name="address" type="text" placeholder="Dirección" class="w-full px-4 py-2 rounded border shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
        <input required name="email" type="email" placeholder="Email" class="w-full px-4 py-2 rounded border shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
      </form>
    `;
    buttonHtml = `
      <div class="flex gap-2">
        <button id="backCheckout" class="w-1/2 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">Atrás</button>
        <button id="nextCheckout" class="w-1/2 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 font-semibold">Continuar</button>
      </div>
    `;
  } else if (checkoutStep === 2) {
    contentHtml = `
      <h2 class="text-2xl font-bold mb-4 dark:text-white">Método de pago</h2>
      <form id="paymentForm" class="space-y-4 mb-6">
        <div class="flex flex-col gap-4">
          <label class="flex items-center p-4 border rounded-lg cursor-pointer transition-all duration-200 has-[:checked]:border-purple-500 has-[:checked]:bg-purple-50 dark:border-gray-600 dark:bg-gray-700 dark:has-[:checked]:bg-purple-900/20">
            <input type="radio" name="paymethod" value="card" class="hidden" checked />
            <div class="flex items-center gap-3">
              <i class="fas fa-credit-card text-2xl text-gray-500 has-[:checked]:text-purple-600 dark:text-gray-300 dark:has-[:checked]:text-purple-400"></i>
              <span class="font-semibold text-gray-700 dark:text-gray-200">Tarjeta de Crédito/Débito</span>
            </div>
          </label>
          <label class="flex items-center p-4 border rounded-lg cursor-pointer transition-all duration-200 has-[:checked]:border-purple-500 has-[:checked]:bg-purple-50 dark:border-gray-600 dark:bg-gray-700 dark:has-[:checked]:bg-purple-900/20">
            <input type="radio" name="paymethod" value="paypal" class="hidden" />
            <div class="flex items-center gap-3">
              <i class="fab fa-paypal text-2xl text-gray-500 has-[:checked]:text-purple-600 dark:text-gray-300 dark:has-[:checked]:text-purple-400"></i>
              <span class="font-semibold text-gray-700 dark:text-gray-200">PayPal</span>
            </div>
          </label>
        </div>
      </form>
    `;
    buttonHtml = `
      <div class="flex gap-2">
        <button id="backCheckout" class="w-1/2 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">Atrás</button>
        <button id="nextCheckout" class="w-1/2 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 font-semibold">Continuar</button>
      </div>
    `;
  } else if (checkoutStep === 3) {
    contentHtml = `
      <div class="flex flex-col items-center justify-center h-full py-12">
        <div class="mb-6">
          <svg width="64" height="64" fill="none" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#22C55E"/><path d="M20 34l8 8 16-16" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
        <h2 class="text-2xl font-bold mb-2 text-center dark:text-white">¡Compra completada!</h2>
        <p class="text-gray-600 mb-6 text-center dark:text-gray-300">Gracias por tu compra. Pronto recibirás un email con los detalles.</p>
      </div>
    `;
    buttonHtml = `<button id="closeCheckout" class="w-full bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700 font-semibold">Cerrar</button>`;
    
    setTimeout(() => {
      if (window.confetti) {
        // Variante 1: Explosión central
        window.confetti({
          particleCount: 120,
          spread: 90,
          origin: { y: 0.6 },
          colors: ['#8B5CF6', '#3B82F6', '#22C55E', '#F59E42', '#F472B6', '#FDE68A'],
          shapes: ['circle', 'square'],
          scalar: 1.2,
        });
        // Variante 2: Lluvia lateral
        setTimeout(() => window.confetti({
          particleCount: 60,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.2 },
          colors: ['#8B5CF6', '#3B82F6', '#F472B6'],
          shapes: ['circle'],
          scalar: 0.9,
        }), 300);
        setTimeout(() => window.confetti({
          particleCount: 60,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.2 },
          colors: ['#22C55E', '#F59E42', '#FDE68A'],
          shapes: ['square'],
          scalar: 0.9,
        }), 300);
        // Variante 3: Estallido en arco iris
        setTimeout(() => window.confetti({
          particleCount: 80,
          spread: 120,
          startVelocity: 45,
          origin: { y: 0.7 },
          colors: ['#8B5CF6', '#3B82F6', '#22C55E', '#F59E42', '#F472B6', '#FDE68A'],
          shapes: ['circle', 'square'],
          scalar: 1.1,
        }), 600);
      }
    }, 500);
  }
  
  // Render content in cartItems area (NOT buttons)
  document.getElementById('cartItems').innerHTML = contentHtml;
  
  // Render buttons in cartActionButton area (SINGLE source of truth)
  document.getElementById('cartActionButton').innerHTML = buttonHtml;
}

// Checkout button handler - usar event delegation
document.addEventListener('click', function(e) {
  // Botón "Checkout" en carrito normal (step 0, cartItems)
  if (e.target && e.target.id === 'checkoutFromCart') {
    checkoutStep = 0;
    renderCheckoutStep();
  }
});

// Multipaso checkout

document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'nextCheckout') {
    if (checkoutStep === 1) {
      const form = document.getElementById('shippingForm');
      if (!form.checkValidity()) { form.reportValidity(); return; }
    }
    checkoutStep++;
    renderCheckoutStep();
  } else if (e.target && e.target.id === 'backCheckout') {
    checkoutStep--;
    renderCheckoutStep();
  } else if (e.target && e.target.id === 'closeCheckout') {
    checkoutStep = 0;
    checkoutActive = false; // Desactivar modo checkout
    const sidebarEl = document.getElementById('cartSidebar');
    if (sidebarEl) sidebarEl.classList.add('translate-x-full');
    const cartBtnEl = document.getElementById('cartBtn');
    if (cartBtnEl) cartBtnEl.setAttribute('aria-expanded', 'false');
    cart = [];
    updateCartUI();
  }
});
