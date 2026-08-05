// --- Web Audio API Cartoon Sound Effects ---
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

// Throttling sound trigger to avoid overlap noise spam
let lastSoundTime = 0;
function throttleSound(fn, delay = 150) {
  const now = Date.now();
  if (now - lastSoundTime > delay) {
    fn();
    lastSoundTime = now;
  }
}

// 1. Playful pop sound (frequency sweep up)
function playPop() {
  try {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.type = 'sine';
    const now = audioCtx.currentTime;
    
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.1);
    
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    osc.start(now);
    osc.stop(now + 0.12);
  } catch (e) {
    console.log("Audio play blocked by browser policies.");
  }
}

// 2. Soft splat sound (frequency slide down quickly)
function playSplat() {
  try {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.type = 'triangle';
    const now = audioCtx.currentTime;
    
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    osc.start(now);
    osc.stop(now + 0.15);
  } catch (e) {
    console.log("Audio play blocked by browser policies.");
  }
}



// --- Cart State & Management ---
let cart = [];

const cartOverlay = document.getElementById('cart-overlay');
const cartDrawer = document.getElementById('cart-drawer');
const cartBtn = document.getElementById('cart-btn');
const cartCloseBtn = document.getElementById('cart-close-btn');
const cartCountBadge = document.getElementById('cart-count');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartEmptyState = document.getElementById('cart-empty-state');
const cartTotalPrice = document.getElementById('cart-total-price');
const checkoutBtn = document.getElementById('checkout-btn');

// Toggle Cart Drawer
function toggleCart() {
  cartDrawer.classList.toggle('open');
  cartOverlay.classList.toggle('open');
  playPop();
}

cartBtn.addEventListener('click', toggleCart);
cartCloseBtn.addEventListener('click', toggleCart);
cartOverlay.addEventListener('click', toggleCart);

// Add to Cart
function addToCart(name, price, img) {
  const existingItem = cart.find(item => item.name === name);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ name, price: parseFloat(price), img, qty: 1 });
  }
  playPop();
  renderCart();
  
  // Slide open the drawer automatically to show addition
  if (!cartDrawer.classList.contains('open')) {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
  }
}

// Remove from Cart
function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  playSplat();
  renderCart();
}

// Update Quantity
function updateQty(name, amount) {
  const item = cart.find(item => item.name === name);
  if (item) {
    item.qty += amount;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.name !== name);
    }
    playPop();
    renderCart();
  }
}

// Render Cart HTML
function renderCart() {
  // Update badge count
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountBadge.innerText = totalCount;
  
  // Pulse animation on count update
  cartCountBadge.style.animation = 'none';
  cartCountBadge.offsetHeight; // trigger reflow
  cartCountBadge.style.animation = 'pop 0.3s ease-out';
  
  if (cart.length === 0) {
    cartEmptyState.style.display = 'flex';
    cartTotalPrice.innerText = '₹0.00';
    
    // Clear dynamic items
    const items = cartItemsContainer.querySelectorAll('.cart-item');
    items.forEach(el => el.remove());
    return;
  }
  
  cartEmptyState.style.display = 'none';
  
  // Re-build listing
  const currentItems = cartItemsContainer.querySelectorAll('.cart-item');
  currentItems.forEach(el => el.remove());
  
  let totalPrice = 0;
  
  cart.forEach(item => {
    totalPrice += item.price * item.qty;
    
    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';
    
    // Define a simplified SVG matching the cart item type
    let itemSvg = '';
    if (item.img === 'double-gold') {
      itemSvg = `<svg viewBox="0 0 100 100" width="45"><path d="M20,40 C20,25 80,25 80,40 Z" fill="#E28743" stroke="var(--color-dark)" stroke-width="3"/><path d="M15,40 L85,40 L85,45 L15,45 Z" fill="#FED330" stroke="var(--color-dark)" stroke-width="2"/><path d="M18,45 Q50,50 82,45 L80,55 Q50,60 20,55 Z" fill="#8B4513" stroke="var(--color-dark)" stroke-width="2"/><path d="M20,55 C20,62 80,62 80,55 Z" fill="#E28743" stroke="var(--color-dark)" stroke-width="3"/></svg>`;
    } else if (item.img === 'cartoon-bacon') {
      itemSvg = `<svg viewBox="0 0 100 100" width="45"><path d="M20,40 C20,25 80,25 80,40 Z" fill="#E28743" stroke="var(--color-dark)" stroke-width="3"/><path d="M12,38 Q30,35 50,38 Q70,41 88,38 L88,42 Z" fill="#A81B18" stroke="var(--color-dark)" stroke-width="2"/><path d="M18,42 Q50,47 82,42 L80,52 Q50,57 20,52 Z" fill="#8B4513" stroke="var(--color-dark)" stroke-width="2"/><path d="M20,52 C20,60 80,60 80,52 Z" fill="#E28743" stroke="var(--color-dark)" stroke-width="3"/></svg>`;
    } else if (item.img === 'veggie-supreme') {
      itemSvg = `<svg viewBox="0 0 100 100" width="45"><path d="M20,40 C20,25 80,25 80,40 Z" fill="#E28743" stroke="var(--color-dark)" stroke-width="3"/><path d="M12,40 C15,42 20,38 25,41 C30,44 88,40 88,40 Z" fill="#26AE60" stroke="var(--color-dark)" stroke-width="2"/><path d="M18,43 Q50,48 82,43 L80,52 Q50,57 20,52 Z" fill="#16A085" stroke="var(--color-dark)" stroke-width="2"/><path d="M20,52 C20,60 80,60 80,52 Z" fill="#E28743" stroke="var(--color-dark)" stroke-width="3"/></svg>`;
    } else {
      itemSvg = `<svg viewBox="0 0 100 100" width="45"><path d="M20,40 C20,25 80,25 80,40 Z" fill="#E28743" stroke="var(--color-dark)" stroke-width="3"/><path d="M14,38 Q35,48 50,38 Q65,30 86,38 L84,43 L16,43 Z" fill="#58D68D" stroke="var(--color-dark)" stroke-width="2"/><path d="M18,43 Q50,50 82,43 L80,52 Q50,57 20,52 Z" fill="#D35400" stroke="var(--color-dark)" stroke-width="2"/><path d="M20,52 C20,60 80,60 80,52 Z" fill="#E28743" stroke="var(--color-dark)" stroke-width="3"/></svg>`;
    }

    itemEl.innerHTML = `
      <div class="cart-item-img">
        ${itemSvg}
      </div>
      <div class="cart-item-details">
        <span class="cart-item-name">${item.name}</span>
        <div class="cart-item-meta">
          <span class="cart-item-price">₹${(item.price * item.qty).toFixed(2)}</span>
          <div class="cart-qty-controls">
            <button class="btn-qty btn-minus" onclick="updateQty('${item.name}', -1)">-</button>
            <span style="font-weight: 700; font-size: 0.95rem;">${item.qty}</span>
            <button class="btn-qty btn-plus" onclick="updateQty('${item.name}', 1)">+</button>
          </div>
        </div>
      </div>
      <i class="fa-solid fa-trash-can cart-item-remove" onclick="removeFromCart('${item.name}')"></i>
    `;
    cartItemsContainer.appendChild(itemEl);
  });
  
  cartTotalPrice.innerText = `₹${totalPrice.toFixed(2)}`;
}

// Wire add-to-cart buttons in Grid
const addButtons = document.querySelectorAll('.btn-add-cart');
addButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.getAttribute('data-name');
    const price = btn.getAttribute('data-price');
    const img = btn.getAttribute('data-img');
    addToCart(name, price, img);
  });
});

checkoutBtn.addEventListener('click', () => {
  if (cart.length > 0) {
    playPop();
    alert("🍔 Thanks for playing! Checkout completed (demo only).");
    cart = [];
    renderCart();
    toggleCart();
  }
});




// --- Crav Travels: Airplane Scroll Animation ---
function initPlaneScroll() {
  const section = document.getElementById('travels-section');
  const pathLine = document.getElementById('plane-path-line');
  const plane = document.getElementById('travels-plane');
  
  if (!section || !pathLine || !plane) return;
  
  // Define coordinate points dynamically based on section size
  function updatePath() {
    const width = section.clientWidth;
    const height = section.clientHeight;
    
    // Create an S-shaped curve relative to the travels container size
    const dStr = `M ${width * 0.1} ${height * 0.2} 
                 Q ${width * 0.3} ${height * 0.05}, ${width * 0.5} ${height * 0.4} 
                 T ${width * 0.9} ${height * 0.75}`;
                 
    pathLine.setAttribute('d', dStr);
  }
  
  updatePath();
  window.addEventListener('resize', updatePath);
  
  // Update plane position based on scroll position of travels section
  window.addEventListener('scroll', () => {
    const rect = section.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    
    // Check if travels section is visible
    if (rect.top < windowHeight && rect.bottom > 0) {
      // Calculate scroll progress percentage (0 to 1) inside this section
      const totalScrollHeight = rect.height + windowHeight;
      const scrolled = windowHeight - rect.top;
      let progress = scrolled / totalScrollHeight;
      progress = Math.max(0, Math.min(1, progress));
      
      // Compute coordinates along the SVG path line
      const pathLength = pathLine.getTotalLength();
      const point = pathLine.getPointAtLength(progress * pathLength);
      
      // Position plane
      plane.style.left = `${point.x - 40}px`;
      plane.style.top = `${point.y - 40}px`;
      
      // Calculate rotation angle (tangent angle of the curve path)
      const delta = 2; // small step forward
      const nextPointVal = Math.min(progress * pathLength + delta, pathLength);
      const nextPoint = pathLine.getPointAtLength(nextPointVal);
      const angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * 180 / Math.PI;
      
      plane.style.transform = `rotate(${angle}deg)`;
    }
  });
}




// --- Smooth Nav Scroll Triggers ---
function initNavScroll() {
  const links = document.querySelectorAll('nav .nav-link, footer .footer-nav-col a');
  
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-target');
      const targetSection = document.getElementById(targetId);
      
      if (targetSection) {
        playPop();
        targetSection.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
  
  // Hero Buttons
  const orderBtn = document.getElementById('hero-order-btn');
  const exploreBtn = document.getElementById('hero-explore-btn');
  
  if (orderBtn) {
    orderBtn.addEventListener('click', () => {
      playPop();
      document.getElementById('menu-section').scrollIntoView({ behavior: 'smooth' });
    });
  }
  
  if (exploreBtn) {
    exploreBtn.addEventListener('click', () => {
      playPop();
      document.getElementById('spices-section').scrollIntoView({ behavior: 'smooth' });
    });
  }
}


// --- Funny Contact Form Handling ---
function initContactForm() {
  const form = document.getElementById('funny-contact-form');
  const overlay = document.getElementById('form-success-overlay');
  const closeBtn = document.getElementById('close-success-btn');
  
  if (!form || !overlay || !closeBtn) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    playSplat();
    overlay.classList.add('show');
  });
  
  closeBtn.addEventListener('click', () => {
    playPop();
    overlay.classList.remove('show');
    form.reset();
  });
}


// --- Theme Toggle Logic (Light / Dark Mode) ---
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (!toggleBtn) return;
  
  const icon = toggleBtn.querySelector('i');
  
  // Check local storage for theme preference
  const currentTheme = localStorage.getItem('theme') || 'light';
  if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    icon.className = 'fa-solid fa-sun';
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
    icon.className = 'fa-solid fa-moon';
  }
  
  toggleBtn.addEventListener('click', () => {
    playPop();
    const activeTheme = document.documentElement.getAttribute('data-theme');
    
    if (activeTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'light');
      icon.className = 'fa-solid fa-moon';
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      icon.className = 'fa-solid fa-sun';
      localStorage.setItem('theme', 'dark');
    }
  });
}


// --- Mobile Nav Drawer Control ---
function initMobileNav() {
  const openBtn = document.getElementById('menu-hamburger-btn');
  const closeBtn = document.getElementById('close-nav-btn');
  const overlay = document.getElementById('mobile-nav-overlay');
  const drawer = document.getElementById('mobile-nav-drawer');
  
  if (!openBtn || !closeBtn || !overlay || !drawer) return;
  
  function toggleNav() {
    playPop();
    overlay.classList.toggle('open');
    drawer.classList.toggle('open');
  }
  
  openBtn.addEventListener('click', toggleNav);
  closeBtn.addEventListener('click', toggleNav);
  overlay.addEventListener('click', toggleNav);
  
  // Bind links inside the mobile nav drawer to scroll and close the drawer
  const links = drawer.querySelectorAll('.mobile-nav-link');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-target');
      const targetEl = document.getElementById(targetId);
      
      toggleNav(); // close drawer
      
      if (targetEl) {
        setTimeout(() => {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }, 300); // Wait for drawer transition to finish
      }
    });
  });
}

// --- Mobile Tap-to-Reveal Card Details ---
function initMobileCardDetails() {
  const cards = document.querySelectorAll('.menu-card');
  cards.forEach(card => {
    const media = card.querySelector('.menu-card-media');
    if (!media) return;
    media.addEventListener('click', (e) => {
      // If click is on a child button (like add-to-cart button or trash icon), don't toggle details
      if (e.target.closest('.btn-add-cart') || e.target.closest('.btn-close-cart')) return;
      playPop();
      media.classList.toggle('details-open');
    });
  });
}


// --- Initialize Everything on Page Load ---
window.addEventListener('DOMContentLoaded', () => {
  // 1. Initial cart render (empty)
  renderCart();
  
  // 2. Setup audio context triggers
  document.body.addEventListener('click', () => {
    initAudio();
  }, { once: true });
  
  // 3. Initialize interactive physics canvases
  
  // 4. Initialize animations and scroll events
  initPlaneScroll();
  initNavScroll();
  initContactForm();
  initThemeToggle();
  initMobileNav();
  initMobileCardDetails();
});
