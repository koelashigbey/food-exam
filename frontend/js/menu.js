// menu.js - Menu page functionality

// Menu data (in a real app, this would come from the API)
const menuItems = [
    // Your menu items array from menu.html
];

document.addEventListener('DOMContentLoaded', function() {
    // Check login status
    const user = Common.checkLoginStatus();
    if (!user) return;
    
    // Load menu items from API
    loadMenuItems();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update cart count
    Common.updateCartCount();
});

async function loadMenuItems() {
    try {
        const response = await fetch(`${Common.API_BASE_URL}/menu`);
        
        if (response.ok) {
            const items = await response.json();
            displayMenuItems(items);
        } else {
            // Fallback to local data if API fails
            displayMenuItems(menuItems);
        }
    } catch (error) {
        console.error('Error loading menu:', error);
        displayMenuItems(menuItems);
    }
}

function displayMenuItems(items) {
    const menuGrid = document.getElementById('menu-grid');
    if (!menuGrid) return;
    
    menuGrid.innerHTML = '';
    
    if (items.length === 0) {
        menuGrid.innerHTML = '<p class="no-items">No food items found.</p>';
        return;
    }
    
    items.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.innerHTML = `
            <div class="menu-item-image">
                <img src="${item.image || 'images/food_placeholder.jpg'}" alt="${item.name}" 
                     onerror="this.src='images/food_placeholder.jpg';">
            </div>
            <div class="menu-item-info">
                <h3>${item.name}</h3>
                <p class="menu-item-description">${item.description}</p>
                <div class="menu-item-details">
                    <span class="menu-item-price">${Common.formatCurrency(item.price)}</span>
                    <span class="menu-item-category">${item.category}</span>
                    <span class="menu-item-cafeteria">${item.cafeteria}</span>
                </div>
                <button class="add-to-cart-btn" data-id="${item.id}">
                    ${item.available ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>
        `;
        menuGrid.appendChild(menuItem);
    });
    
    // Add event listeners to cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', function() {
            const itemId = this.getAttribute('data-id');
            addToCart(itemId, items);
        });
    });
}

function setupEventListeners() {
    // Category filter
    const categoryButtons = document.querySelectorAll('.category-btn');
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            const category = this.getAttribute('data-category');
            filterMenuItems(category);
        });
    });
    
    // Search functionality
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

function filterMenuItems(category) {
    const allItems = [...menuItems];
    
    if (category === 'all') {
        displayMenuItems(allItems);
    } else {
        const filteredItems = allItems.filter(item => item.category === category);
        displayMenuItems(filteredItems);
    }
}

function performSearch() {
    const searchInput = document.getElementById('search-input');
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        const activeCategory = document.querySelector('.category-btn.active')?.getAttribute('data-category') || 'all';
        filterMenuItems(activeCategory);
        return;
    }
    
    const searchResults = menuItems.filter(item => 
        item.name.toLowerCase().includes(searchTerm) ||
        item.description.toLowerCase().includes(searchTerm) ||
        item.cafeteria.toLowerCase().includes(searchTerm)
    );
    
    displayMenuItems(searchResults);
}

function addToCart(itemId, items) {
    const item = items.find(i => i.id == itemId);
    
    if (!item) {
        alert('Item not found!');
        return;
    }
    
    if (!item.available) {
        alert('Sorry, this item is currently out of stock!');
        return;
    }
    
    // Get current cart
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if item already in cart
    const existingItem = cart.find(i => i.id == itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...item,
            quantity: 1
        });
    }
    
    // Save cart
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart count
    Common.updateCartCount();
    
    // Show confirmation
    alert(`${item.name} added to cart!`);
}