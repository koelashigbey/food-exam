// cart.js - Cart page functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check login status
    const user = Common.checkLoginStatus();
    if (!user) return;
    
    // Update user info
    Common.updateUserGreeting();
    
    // Load cart items
    loadCart();
    
    // Update cart count
    Common.updateCartCount();
    
    // Setup event listeners
    setupEventListeners();
});

function loadCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCartDiv = document.getElementById('cart-empty');
    const cartContentDiv = document.getElementById('cart-content');
    
    if (!cartItemsContainer || !emptyCartDiv || !cartContentDiv) return;
    
    if (cart.length === 0) {
        emptyCartDiv.style.display = 'block';
        cartContentDiv.style.display = 'none';
        return;
    }
    
    emptyCartDiv.style.display = 'none';
    cartContentDiv.style.display = 'flex';
    
    cartItemsContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image || 'images/food_placeholder.jpg'}" alt="${item.name}" 
                     onerror="this.src='images/food_placeholder.jpg';">
            </div>
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p>${item.cafeteria}</p>
                <p class="cart-item-price">${Common.formatCurrency(item.price)}</p>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-btn minus" data-index="${index}">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn plus" data-index="${index}">+</button>
            </div>
            <div class="cart-item-total">
                ${Common.formatCurrency(item.price * item.quantity)}
            </div>
            <button class="remove-btn" data-index="${index}">×</button>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    // Add event listeners to cart buttons
    addCartEventListeners();
    
    // Update cart summary
    updateCartSummary(cart);
}

function setupEventListeners() {
    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', placeOrder);
    }
    
    // Update delivery address
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const deliveryAddress = document.getElementById('delivery-address');
    if (deliveryAddress) {
        if (user.roomNumber) {
            deliveryAddress.textContent = `Deliver to: ${user.roomNumber}`;
        } else {
            deliveryAddress.textContent = 'Please update your room number';
        }
    }
}

function addCartEventListeners() {
    // Quantity buttons
    document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            updateQuantity(index, -1);
        });
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            updateQuantity(index, 1);
        });
    });
    
    // Remove buttons
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            removeFromCart(index);
        });
    });
}

function updateQuantity(index, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (index >= 0 && index < cart.length) {
        cart[index].quantity += change;
        
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        loadCart();
        Common.updateCartCount();
    }
}

function removeFromCart(index) {
    if (confirm('Remove this item from cart?')) {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        if (index >= 0 && index < cart.length) {
            cart.splice(index, 1);
            localStorage.setItem('cart', JSON.stringify(cart));
            loadCart();
            Common.updateCartCount();
        }
    }
}

function updateCartSummary(cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = 5.00;
    const total = subtotal + deliveryFee;
    
    document.getElementById('subtotal').textContent = Common.formatCurrency(subtotal);
    document.getElementById('total-price').textContent = Common.formatCurrency(total);
}

async function placeOrder() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const user = JSON.parse(localStorage.getItem('user')) || {};
    
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const order = {
        userId: user.id,
        items: cart,
        deliveryAddress: user.roomNumber || 'Campus Hostel',
        studentId: user.studentId,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 5.00
    };
    
    try {
        const response = await fetch(`${Common.API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(order)
        });
        
        if (response.ok) {
            const orderData = await response.json();
            
            // Clear cart
            localStorage.removeItem('cart');
            
            // Save order to localStorage for immediate display
            let orders = JSON.parse(localStorage.getItem('orders')) || [];
            orders.push(orderData);
            localStorage.setItem('orders', JSON.stringify(orders));
            
            alert(`Order placed successfully! Order ID: ${orderData.orderId}`);
            window.location.href = 'orders.html';
        } else {
            const error = await response.json();
            alert(`Order failed: ${error.message || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Order error:', error);
        alert('Order failed. Please try again.');
    }
}