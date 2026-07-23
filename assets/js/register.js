/**
 * ClinicCare - Register Page JavaScript
 * Handles form validation, user registration, and UI interactions
 */

// ===================================
// DOM Elements
// ===================================
const registerForm = document.getElementById('registerForm');
const fullNameInput = document.getElementById('fullName');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const agreeTermsCheckbox = document.getElementById('agreeTerms');
const togglePasswordBtn = document.getElementById('togglePassword');
const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');
const toggleIcon = document.getElementById('toggleIcon');
const toggleConfirmIcon = document.getElementById('toggleConfirmIcon');
const registerBtn = document.getElementById('registerBtn');
const registerBtnText = document.getElementById('registerBtnText');
const registerBtnSpinner = document.getElementById('registerBtnSpinner');
const alertMessage = document.getElementById('alertMessage');
const alertText = document.getElementById('alertText');

// Error elements
const fullNameError = document.getElementById('fullNameError');
const emailError = document.getElementById('emailError');
const phoneError = document.getElementById('phoneError');
const passwordError = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');
const termsError = document.getElementById('termsError');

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
    
    // Add event listeners
    initEventListeners();
});

/**
 * Initialize all event listeners
 */
function initEventListeners() {
    // Form submission
    registerForm.addEventListener('submit', handleRegister);
    
    // Toggle password visibility
    togglePasswordBtn.addEventListener('click', () => togglePasswordVisibility('password'));
    toggleConfirmPasswordBtn.addEventListener('click', () => togglePasswordVisibility('confirmPassword'));
    
    // Real-time validation
    fullNameInput.addEventListener('blur', validateFullName);
    emailInput.addEventListener('blur', validateEmail);
    phoneInput.addEventListener('blur', validatePhone);
    passwordInput.addEventListener('blur', validatePassword);
    confirmPasswordInput.addEventListener('blur', validateConfirmPassword);
    agreeTermsCheckbox.addEventListener('change', validateTerms);
    
    // Remove error on input
    fullNameInput.addEventListener('input', () => clearFieldError(fullNameInput, fullNameError));
    emailInput.addEventListener('input', () => clearFieldError(emailInput, emailError));
    phoneInput.addEventListener('input', () => clearFieldError(phoneInput, phoneError));
    passwordInput.addEventListener('input', () => {
        clearFieldError(passwordInput, passwordError);
        if (confirmPasswordInput.value) {
            validateConfirmPassword();
        }
    });
    confirmPasswordInput.addEventListener('input', () => clearFieldError(confirmPasswordInput, confirmPasswordError));
}

// ===================================
// Password Visibility Toggle
// ===================================

/**
 * Toggle password visibility
 * @param {string} field - 'password' or 'confirmPassword'
 */
function togglePasswordVisibility(field) {
    const input = field === 'password' ? passwordInput : confirmPasswordInput;
    const icon = field === 'password' ? toggleIcon : toggleConfirmIcon;
    
    const type = input.type === 'password' ? 'text' : 'password';
    input.type = type;
    
    // Toggle icon
    if (type === 'password') {
        icon.classList.remove('bi-eye-slash');
        icon.classList.add('bi-eye');
    } else {
        icon.classList.remove('bi-eye');
        icon.classList.add('bi-eye-slash');
    }
}

// ===================================
// Form Validation
// ===================================

/**
 * Validate full name
 * @returns {boolean} - True if valid, false otherwise
 */
function validateFullName() {
    const fullName = fullNameInput.value.trim();
    
    // Check if name is empty
    if (!fullName) {
        showFieldError(fullNameInput, fullNameError, 'Full name is required');
        return false;
    }
    
    // Check minimum length
    if (fullName.length < 3) {
        showFieldError(fullNameInput, fullNameError, 'Name must be at least 3 characters');
        return false;
    }
    
    // Check if name contains only letters and spaces
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!nameRegex.test(fullName)) {
        showFieldError(fullNameInput, fullNameError, 'Name can only contain letters and spaces');
        return false;
    }
    
    // Clear error if valid
    clearFieldError(fullNameInput, fullNameError);
    return true;
}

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
 * Validate phone number
 * @returns {boolean} - True if valid, false otherwise
 */
function validatePhone() {
    const phone = phoneInput.value.trim();
    
    // Check if phone is empty
    if (!phone) {
        showFieldError(phoneInput, phoneError, 'Phone number is required');
        return false;
    }
    
    // Check phone format (allow digits, spaces, dashes, parentheses, plus)
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (!phoneRegex.test(phone)) {
        showFieldError(phoneInput, phoneError, 'Please enter a valid phone number');
        return false;
    }
    
    // Check minimum length (at least 10 digits)
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
        showFieldError(phoneInput, phoneError, 'Phone number must be at least 10 digits');
        return false;
    }
    
    // Clear error if valid
    clearFieldError(phoneInput, phoneError);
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
 * Validate confirm password matches password
 * @returns {boolean} - True if valid, false otherwise
 */
function validateConfirmPassword() {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    
    // Check if confirm password is empty
    if (!confirmPassword) {
        showFieldError(confirmPasswordInput, confirmPasswordError, 'Please confirm your password');
        return false;
    }
    
    // Check if passwords match
    if (password !== confirmPassword) {
        showFieldError(confirmPasswordInput, confirmPasswordError, 'Passwords do not match');
        return false;
    }
    
    // Clear error if valid
    clearFieldError(confirmPasswordInput, confirmPasswordError);
    return true;
}

/**
 * Validate terms checkbox
 * @returns {boolean} - True if valid, false otherwise
 */
function validateTerms() {
    if (!agreeTermsCheckbox.checked) {
        showFieldError(agreeTermsCheckbox, termsError, 'You must agree to the terms and conditions');
        return false;
    }
    
    clearFieldError(agreeTermsCheckbox, termsError);
    return true;
}

/**
 * Validate entire form
 * @returns {boolean} - True if form is valid, false otherwise
 */
function validateForm() {
    const isFullNameValid = validateFullName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isPasswordValid = validatePassword();
    const isConfirmPasswordValid = validateConfirmPassword();
    const isTermsValid = validateTerms();
    
    return isFullNameValid && isEmailValid && isPhoneValid && 
           isPasswordValid && isConfirmPasswordValid && isTermsValid;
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
// Registration Handler
// ===================================

/**
 * Handle register form submission
 * @param {Event} e - Form submit event
 */
async function handleRegister(e) {
    e.preventDefault();
    
    // Hide any existing alerts
    hideAlert();
    
    // Validate form
    if (!validateForm()) {
        showAlert('Please fix the errors in the form');
        return;
    }
    
    // Get form data
    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;
    
    // Show loading state
    setLoadingState(true);
    
    try {
        // Check if email already exists
        const emailExists = await checkEmailExists(email);
        
        if (emailExists) {
            showAlert('This email is already registered. Please use a different email.');
            setLoadingState(false);
            return;
        }
        
        // Create new user object
        const newUser = {
            name: fullName,
            email: email,
            phone: phone,
            password: password,
            role: 'patient',
            createdAt: new Date().toISOString()
        };
        
        // Register user
        const registeredUser = await registerUser(newUser);
        
        if (registeredUser) {
            // Show success message
            showAlert('Account created successfully! Redirecting to dashboard...', 'success');
            
            // Login user automatically
            const { password: _, ...userWithoutPassword } = registeredUser;
            loginUser(userWithoutPassword);
            
            // Redirect to dashboard after a short delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            showAlert('Registration failed. Please try again.');
            setLoadingState(false);
        }
    } catch (error) {
        console.error('Registration error:', error);
        showAlert('An error occurred. Please check if the server is running and try again.');
        setLoadingState(false);
    }
}

/**
 * Check if email already exists
 * @param {string} email - Email to check
 * @returns {Promise<boolean>} - True if email exists, false otherwise
 */
async function checkEmailExists(email) {
    try {
        const response = await fetch(`${USERS_ENDPOINT}?email=${encodeURIComponent(email)}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const users = await response.json();
        return users.length > 0;
    } catch (error) {
        console.error('Error checking email:', error);
        throw error;
    }
}

/**
 * Register new user with JSON Server
 * @param {Object} userData - User data to register
 * @returns {Promise<Object|null>} - Registered user object or null
 */
async function registerUser(userData) {
    try {
        const response = await fetch(USERS_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const registeredUser = await response.json();
        return registeredUser;
    } catch (error) {
        console.error('Registration error:', error);
        throw error;
    }
}

/**
 * Set loading state for register button
 * @param {boolean} isLoading - Loading state
 */
function setLoadingState(isLoading) {
    if (isLoading) {
        registerBtn.disabled = true;
        registerBtnText.textContent = 'Creating Account...';
        registerBtnSpinner.classList.remove('d-none');
    } else {
        registerBtn.disabled = false;
        registerBtnText.textContent = 'Create Account';
        registerBtnSpinner.classList.add('d-none');
    }
}

// ===================================
// Utility Functions
// ===================================

/**
 * Prevent access to register page if user is already logged in
 */
window.addEventListener('load', () => {
    if (checkAuth()) {
        window.location.href = 'dashboard.html';
    }
});
