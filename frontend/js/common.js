// common.js - Shared functionality across all pages

// Check if user is logged in and update UI
function checkLoginStatus() {
    const user = localStorage.getItem('user');
    const currentPage = window.location.pathname.split('/').pop();
    
    // Pages that don't require authentication
    const publicPages = ['index.html', 'login.html', 'signup.html'];
    
    if (!user && !publicPages.includes(currentPage)) {
        alert('Please login first!');
        window.location.href = 'login.html';
        return false;
    }
    
    return user ? JSON.parse(user) : null;
}

// Update cart count in navigation
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = cart.reduce((total, item) => total + (item.quantity || 1), 0);
    
    const cartCountElements = document.querySelectorAll('#cart-count');
    cartCountElements.forEach(element => {
        element.textContent = cartCount;
    });
}

// Update user greeting
function updateUserGreeting() {
    const user = localStorage.getItem('user');
    const greetingElement = document.getElementById('user-greeting');
    
    if (user && greetingElement) {
        try {
            const userData = JSON.parse(user);
            greetingElement.textContent = `Welcome ${userData.name || userData.email}!`;
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    localStorage.removeItem('cart');
    window.location.href = 'index.html';
}

// Format currency
function formatCurrency(amount) {
    return `GH₵ ${parseFloat(amount).toFixed(2)}`;
}

// API base URL
const API_BASE_URL = 'http://localhost:3000/api'; // Change to your backend URL

// Export functions for use in other files
window.Common = {
    checkLoginStatus,
    updateCartCount,
    updateUserGreeting,
    logout,
    formatCurrency,
    API_BASE_URL
};