let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentProducts = products;
let userLoggedIn = JSON.parse(localStorage.getItem('userLoggedIn')) || false;
let orders = JSON.parse(localStorage.getItem('orders')) || [];

document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    updateLoginUI();
    showPage('login');
    
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);
});

function showPage(pageId) {
    if (!userLoggedIn && pageId !== 'login' && pageId !== 'signup') {
        showPage('login');
        return;
    }
    
    document.querySelectorAll('.page').forEach(function(page) {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
    
    if (pageId === 'home') renderProducts();
    if (pageId === 'cart') renderCart();
    if (pageId === 'tracking') renderTracking();
    if (pageId === 'checkout') updateCheckoutTotal();
    hideProfileDropdown();
}

function toggleLogin() {
    if (userLoggedIn) {
        toggleProfileDropdown();
    } else {
        showPage('login');
    }
}

function toggleProfileDropdown() {
    const dropdown = document.getElementById('profileDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    } else {
        createProfileDropdown();
    }
}

function createProfileDropdown() {
    const icon = document.getElementById('loginIcon');
    const dropdown = document.createElement('div');
    dropdown.id = 'profileDropdown';
    dropdown.innerHTML = `
        <div class="profile-menu">
            <div class="menu-item" data-tooltip="View your orders and profile info" onclick="showPage('tracking'); hideProfileDropdown();">
                <span class="material-icons">account_circle</span> My Profile
            </div>
            <div class="menu-item" data-tooltip="Sign out of your account" onclick="logout();">
                <span class="material-icons">logout</span> Logout
            </div>
        </div>
    `;
    dropdown.style.cssText = `
        position: absolute; right: 2rem; top: 70px; background: rgba(0,0,0,0.95); 
        backdrop-filter: blur(10px); border-radius: 15px; padding: 10px 0; 
        box-shadow: 0 10px 30px rgba(0,0,0,0.3); z-index: 2000; display: block;
        min-width: 180px;
    `;
    icon.parentNode.appendChild(dropdown);
}


function hideProfileDropdown() {
    const dropdown = document.getElementById('profileDropdown');
    if (dropdown) dropdown.style.display = 'none';
}

function updateLoginUI() {
    const icon = document.getElementById('loginIcon');
    if (userLoggedIn) {
        icon.textContent = 'account_circle';
        icon.title = 'Profile Menu';
        icon.onclick = toggleLogin;
    } else {
        icon.textContent = 'login';
        icon.title = 'Sign In';
        icon.onclick = toggleLogin;
    }
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    if (email && password) {
        userLoggedIn = true;
        localStorage.setItem('userLoggedIn', 'true');
        updateLoginUI();
        document.getElementById('loginForm').reset();
        showPage('home');
    }
}

function handleSignup(e) {
    e.preventDefault();
    showPage('login');
}

function goHome() {
    if (userLoggedIn) {
        showPage('home');
    } else {
        showPage('login');
    }
}

function renderProducts(filtered = currentProducts) {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = filtered.map(function(p) {
        return `
            <div class="product-card">
                <img src="${p.img}" alt="${p.name}" class="product-img" onerror="this.src='https://via.placeholder.com/300x250/ddd?text=Image'">
                <div class="product-info">
                    <h3>${p.name}</h3>
                    <div class="price">$${p.price}</div>
                    <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
                </div>
            </div>
        `;
    }).join('');
}

function searchProducts() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    currentProducts = products.filter(function(p) {
        return p.name.toLowerCase().includes(query);
    });
    if (document.getElementById('home').classList.contains('active')) {
        renderProducts();
    }
}

function filterCategory(cat) {
    if (cat === 'all') {
        currentProducts = products;
    } else {
        currentProducts = products.filter(function(p) {
            return p.category === cat;
        });
    }
    renderProducts();
}

function addToCart(id) {
    const prod = products.find(function(p) { return p.id === id; });
    const item = cart.find(function(i) { return i.id === id; });
    if (item) {
        item.qty++;
    } else {
        cart.push(Object.assign({}, prod, {qty: 1}));
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

function renderCart() {
    const container = document.getElementById('cartItems');
    if (cart.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:4rem 2rem; background: rgba(255,255,255,0.1); border-radius: 20px; color: white;">
                <span class="material-icons" style="font-size: 6rem; color: #ff6b6b; margin-bottom: 1rem;">shopping_cart</span>
                <h2 style="font-size: 2rem; margin-bottom: 1rem;">Your cart is empty</h2>
                <p style="font-size: 1.2rem; opacity: 0.8;">Start shopping to add items!</p>
                <button onclick="showPage('home')" style="margin-top: 2rem; padding: 1rem 2rem; background: #ff9900; color: white; border: none; border-radius: 25px; font-size: 1.1rem; cursor: pointer;">Start Shopping</button>
            </div>
        `;
        document.getElementById('cartTotal').textContent = '0';
        return;
    }
    
    container.innerHTML = cart.map(function(item) {
        return `
            <div class="cart-item-enhanced">
                <div class="cart-image-container">
                    <img src="${item.img}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/120x120/ddd/fff?text=${item.name.slice(0,1)}'">
                    <div class="item-badge">-${Math.floor(Math.random()*20)}%</div>
                </div>
                <div style="flex:1; padding: 1rem;">
                    <h4 style="margin: 0 0 0.5rem 0; font-size: 1.1rem;">${item.name}</h4>
                    <p style="color: #ff6b6b; font-weight: bold; margin: 0 0 0.5rem 0;">$${item.price} each</p>
                    <div class="qty-controls-enhanced">
                        <button class="qty-btn-enhanced" onclick="updateQty(${item.id}, -1)">−</button>
                        <span style="min-width:40px; text-align:center; font-weight: bold; font-size: 1.2rem; color: #333;">${item.qty}</span>
                        <button class="qty-btn-enhanced" onclick="updateQty(${item.id}, 1)">+</button>
                    </div>
                </div>
                <div style="text-align: right; padding: 1rem;">
                    <div style="font-size: 1.4rem; font-weight: bold; color: #ff6b6b; margin-bottom: 0.5rem;">
                        $${(item.price * item.qty).toFixed(2)}
                    </div>
                    <button class="remove-btn-enhanced" onclick="removeFromCart(${item.id})">
                        <span class="material-icons" style="font-size: 1.2rem;">delete</span> Remove
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    document.getElementById('cartTotal').textContent = cart.reduce(function(sum, i) { return sum + i.price * i.qty; }, 0).toFixed(2);
}


function updateQty(id, change) {
    const item = cart.find(function(i) { return i.id === id; });
    if (item) {
        item.qty += change;
        if (item.qty <= 0) {
            removeFromCart(id);
        } else {
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCart();
            updateCartCount();
        }
    }
}

function removeFromCart(id) {
    cart = cart.filter(function(i) { return i.id !== id; });
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
    updateCartCount();
}

function updateCartCount() {
    const count = cart.reduce(function(sum, i) { return sum + i.qty; }, 0);
    document.getElementById('cartCount').textContent = count || 0;
}

function updateCheckoutTotal() {
    document.getElementById('checkoutTotal').textContent = cart.reduce(function(sum, i) { return sum + i.price * i.qty; }, 0).toFixed(2) || '0';
}

function handleCheckout(e) {
    e.preventDefault();
    if (cart.length === 0) {
        showPage('cart');
        return;
    }
    
    const orderId = 'CS' + Date.now();
    const newOrder = {
        id: orderId,
        items: JSON.parse(JSON.stringify(cart)),
        date: new Date().toLocaleString(),
        status: 'Order Placed - Processing',
        total: cart.reduce(function(sum, i) { return sum + i.price * i.qty; }, 0)
    };
    orders.unshift(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));
    cart = [];
    localStorage.setItem('cart', '[]');
    updateCartCount();
    showPage('tracking');
}

function renderTracking() {
    const list = document.getElementById('orderList');
    if (orders.length === 0) {
        list.innerHTML = '<p style="text-align:center; font-size:1.5rem; color:#666; padding:3rem;">No orders yet. Start shopping!</p>';
        return;
    }
    list.innerHTML = orders.map(function(order) {
        return `
            <div class="tracking-item">
                <h3>Order #${order.id}</h3>
                <p><strong>Date:</strong> ${order.date}</p>
                <p><strong>Status:</strong> ${order.status}</p>
                <p><strong>Items:</strong> ${order.items.length}</p>
                <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
            </div>
        `;
    }).join('');
}

function logout() {
    userLoggedIn = false;
    localStorage.removeItem('userLoggedIn');
    updateLoginUI();
    showPage('login');
}

// Hide dropdown when clicking outside
document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('profileDropdown');
    const icon = document.getElementById('loginIcon');
    if (dropdown && !dropdown.contains(e.target) && !icon.contains(e.target)) {
        hideProfileDropdown();
    }
});

