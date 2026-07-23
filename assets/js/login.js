/**
 * ClinicCare - Login Page JavaScript
 * Handles form validation, authentication, and UI interactions
 */

// ===================================
// DOM Elements
// ===================================
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberMeCheckbox = document.getElementById('rememberMe');
const togglePasswordBtn = document.getElementById('togglePassword');
const toggleIcon = document.getElementById('toggleIcon');
const loginBtn = document.getElementById('loginBtn');
const loginBtnText = document.getElementById('loginBtnText');
const loginBtnSpinner = document.getElementById('loginBtnSpinner');
const alertMessage = document.getElementById('alertMessage');
const alertText = document.getElementById('alertText');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');

// ===================================
// Configuration
// ===================================
const API_URL = 'http://localhost:3000';
const USERS_ENDPOINT = `${API_URL}/users`;

// ===================================
// Event Listeners
// ===================================

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    if (checkAuth()) {
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Load remembered email if exists
    loadRememberedEmail();
    
    // Add event listeners
    initEventListeners();
});

/**
 * Initialize all event listeners
 */
function initEventListeners() {
    // Form submission
    loginForm.addEventListener('submit', handleLogin);
    
    // Toggle password visibility
    togglePasswordBtn.addEventListener('click', togglePasswordVisibility);
    
    // Real-time validation
    emailInput.addEventListener('blur', validateEmail);
    passwordInput.addEventListener('blur', validatePassword);
    
    // Remove error on input
    emailInput.addEventListener('input', () => clearFieldError(emailInput, emailError));
    passwordInput.addEventListener('input', () => clearFieldError(passwordInput, passwordError));
}

// ===================================
// Password Visibility Toggle
// ===================================

/**
 * Toggle password visibility
 */
function togglePasswordVisibility() {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    
    // Toggle icon
    if (type === 'password') {
        toggleIcon.classList.remove('bi-eye-slash');
        toggleIcon.classList.add('bi-eye');
    } else {
        toggleIcon.classList.remove('bi-eye');
        toggleIcon.classList.add('bi-eye-slash');
    }
}

// ===================================
// Form Validation
// ===================================

/**
 * Validate email format
 * @returns {boolean} - True if valid, false otherwise
 */
function validateEmail() {
    const email = emailInput.value.trim();
    
    // Check if email is empty
    if (!email) {
        showFieldError(emailInput, emailError, 'Email address is required');
        return false;
    }
    
    // Check email format using regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showFieldError(emailInput, emailError, 'Please enter a valid email address');
        return false;
    }
    
    // Clear error if valid
    clearFieldError(emailInput, emailError);
    return true;
}

/**
 * Validate password field
 * @returns {boolean} - True if valid, false otherwise
 */
function validatePassword() {
    const password = passwordInput.value;
    
    // Check if password is empty
    if (!password) {
        showFieldError(passwordInput, passwordError, 'Password is required');
        return false;
    }
    
    // Check minimum length
    if (password.length < 6) {
        showFieldError(passwordInput, passwordError, 'Password must be at least 6 characters');
        return false;
    }
    
    // Clear error if valid
    clearFieldError(passwordInput, passwordError);
    return true;
}

/**
 * Validate entire form
 * @returns {boolean} - True if form is valid, false otherwise
 */
function validateForm() {
    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();
    
    return isEmailValid && isPasswordValid;
}

/**
 * Show field error
 * @param {HTMLElement} input - Input element
 * @param {HTMLElement} errorElement - Error message element
 * @param {string} message - Error message
 */
function showFieldError(input, errorElement, message) {
    input.classList.add('is-invalid');
    errorElement.textContent = message;
    errorElement.style.display = 'block';
}

/**
 * Clear field error
 * @param {HTMLElement} input - Input element
 * @param {HTMLElement} errorElement - Error message element
 */
function clearFieldError(input, errorElement) {
    input.classList.remove('is-invalid');
    errorElement.textContent = '';
    errorElement.style.display = 'none';
}

// ===================================
// Alert Messages
// ===================================

/**
 * Show alert message
 * @param {string} message - Alert message
 * @param {string} type - Alert type (danger, success)
 */
function showAlert(message, type = 'danger') {
    alertText.textContent = message;
    alertMessage.className = `alert alert-${type} alert-dismissible fade show`;
    alertMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideAlert();
    }, 5000);
}

/**
 * Hide alert message
 */
function hideAlert() {
    alertMessage.classList.remove('show');
}

// ===================================
// Remember Me Feature
// ===================================

/**
 * Load remembered email from localStorage
 */
function loadRememberedEmail() {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
        emailInput.value = rememberedEmail;
        rememberMeCheckbox.checked = true;
    }
}

/**
 * Save email to localStorage if Remember Me is checked
 */
function saveRememberedEmail() {
    if (rememberMeCheckbox.checked) {
        localStorage.setItem('rememberedEmail', emailInput.value.trim());
    } else {
        localStorage.removeItem('rememberedEmail');
    }
}

// ===================================
// Login Handler
// ===================================

/**
 * Handle login form submission
 * @param {Event} e - Form submit event
 */
async function handleLogin(e) {
    e.preventDefault();
    
    // Hide any existing alerts
    hideAlert();
    
    // Validate form
    if (!validateForm()) {
        return;
    }
    
    // Get form data
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    // Show loading state
    setLoadingState(true);
    
    try {
        // Authenticate user
        const user = await authenticateUser(email, password);
        
        if (user) {
            // Save remembered email
            saveRememberedEmail();
            
            // Login user (save to localStorage)
            loginUser(user);
            
            // Show success message (brief)
            showAlert('Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard after a short delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            // Show error message
            showAlert('Invalid email or password. Please try again.');
            setLoadingState(false);
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert('An error occurred. Please check if the server is running and try again.');
        setLoadingState(false);
    }
}

/**
 * Authenticate user with JSON Server
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object|null>} - User object if authenticated, null otherwise
 */
async function authenticateUser(email, password) {
    try {
        // Fetch users from JSON Server
        const response = await fetch(`${USERS_ENDPOINT}?email=${encodeURIComponent(email)}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const users = await response.json();
        
        // Check if user exists and password matches
        if (users.length > 0) {
            const user = users[0];
            
            // In production, passwords should be hashed
            // For this project, we're using plain text comparison as per requirements
            if (user.password === password) {
                // Remove password from user object before returning
                const { password: _, ...userWithoutPassword } = user;
                return userWithoutPassword;
            }
        }
        
        return null;
    } catch (error) {
        console.error('Authentication error:', error);
        throw error;
    }
}

/**
 * Set loading state for login button
 * @param {boolean} isLoading - Loading state
 */
function setLoadingState(isLoading) {
    if (isLoading) {
        loginBtn.disabled = true;
        loginBtnText.textContent = 'Logging in...';
        loginBtnSpinner.classList.remove('d-none');
    } else {
        loginBtn.disabled = false;
        loginBtnText.textContent = 'Login';
        loginBtnSpinner.classList.add('d-none');
    }
}

// ===================================
// Utility Functions
// ===================================

/**
 * Prevent access to login page if user is already logged in
 */
window.addEventListener('load', () => {
    if (checkAuth()) {
        window.location.href = 'dashboard.html';
    }
});
