/**
 * ClinicCare - Register Page Logic
 * Used by pages/register.html
 */

const API_URL        = 'http://localhost:3000';
const USERS_ENDPOINT = `${API_URL}/api/users`;

// DOM refs
const registerForm         = document.getElementById('registerForm');
const fullNameInput        = document.getElementById('fullName');
const emailInput           = document.getElementById('email');
const phoneInput           = document.getElementById('phone');
const passwordInput        = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const agreeTerms           = document.getElementById('agreeTerms');
const togglePasswordBtn    = document.getElementById('togglePassword');
const toggleConfirmBtn     = document.getElementById('toggleConfirmPassword');
const toggleIcon           = document.getElementById('toggleIcon');
const toggleConfirmIcon    = document.getElementById('toggleConfirmIcon');
const registerBtn          = document.getElementById('registerBtn');
const registerBtnText      = document.getElementById('registerBtnText');
const registerBtnSpinner   = document.getElementById('registerBtnSpinner');
const alertMessage         = document.getElementById('alertMessage');
const alertText            = document.getElementById('alertText');

const fullNameError        = document.getElementById('fullNameError');
const emailError           = document.getElementById('emailError');
const phoneError           = document.getElementById('phoneError');
const passwordError        = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');
const termsError           = document.getElementById('termsError');

document.addEventListener('DOMContentLoaded', () => {
    preventAuthAccess();

    registerForm.addEventListener('submit', handleRegister);
    togglePasswordBtn.addEventListener('click',  () => toggleVis(passwordInput, toggleIcon));
    toggleConfirmBtn.addEventListener('click',   () => toggleVis(confirmPasswordInput, toggleConfirmIcon));

    fullNameInput.addEventListener('blur',        validateFullName);
    emailInput.addEventListener('blur',           validateEmail);
    phoneInput.addEventListener('blur',           validatePhone);
    passwordInput.addEventListener('blur',        validatePassword);
    confirmPasswordInput.addEventListener('blur', validateConfirmPassword);
    agreeTerms.addEventListener('change',         validateTerms);

    fullNameInput.addEventListener('input',        () => clearFieldError(fullNameInput, fullNameError));
    emailInput.addEventListener('input',           () => clearFieldError(emailInput, emailError));
    phoneInput.addEventListener('input',           () => clearFieldError(phoneInput, phoneError));
    passwordInput.addEventListener('input',        () => { clearFieldError(passwordInput, passwordError); if (confirmPasswordInput.value) validateConfirmPassword(); });
    confirmPasswordInput.addEventListener('input', () => clearFieldError(confirmPasswordInput, confirmPasswordError));
});

function toggleVis(input, icon) {
    const type = input.type === 'password' ? 'text' : 'password';
    input.type = type;
    icon.classList.toggle('bi-eye',      type === 'password');
    icon.classList.toggle('bi-eye-slash', type === 'text');
}

// ---- Validation ----
function validateFullName() {
    const v = fullNameInput.value.trim();
    if (!v)           { showFieldError(fullNameInput, fullNameError, 'Full name is required'); return false; }
    if (v.length < 3) { showFieldError(fullNameInput, fullNameError, 'Name must be at least 3 characters'); return false; }
    if (!/^[a-zA-Z\s]+$/.test(v)) { showFieldError(fullNameInput, fullNameError, 'Name can only contain letters and spaces'); return false; }
    clearFieldError(fullNameInput, fullNameError); return true;
}
function validateEmail() {
    const v = emailInput.value.trim();
    if (!v) { showFieldError(emailInput, emailError, 'Email address is required'); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { showFieldError(emailInput, emailError, 'Please enter a valid email address'); return false; }
    clearFieldError(emailInput, emailError); return true;
}
function validatePhone() {
    const v = phoneInput.value.trim();
    if (!v) { showFieldError(phoneInput, phoneError, 'Phone number is required'); return false; }
    if (!/^[\d\s\-\+\(\)]+$/.test(v)) { showFieldError(phoneInput, phoneError, 'Please enter a valid phone number'); return false; }
    if (v.replace(/\D/g, '').length < 10) { showFieldError(phoneInput, phoneError, 'Phone number must be at least 10 digits'); return false; }
    clearFieldError(phoneInput, phoneError); return true;
}
function validatePassword() {
    const v = passwordInput.value;
    if (!v)           { showFieldError(passwordInput, passwordError, 'Password is required'); return false; }
    if (v.length < 6) { showFieldError(passwordInput, passwordError, 'Password must be at least 6 characters'); return false; }
    clearFieldError(passwordInput, passwordError); return true;
}
function validateConfirmPassword() {
    const v = confirmPasswordInput.value;
    if (!v)                         { showFieldError(confirmPasswordInput, confirmPasswordError, 'Please confirm your password'); return false; }
    if (v !== passwordInput.value)  { showFieldError(confirmPasswordInput, confirmPasswordError, 'Passwords do not match'); return false; }
    clearFieldError(confirmPasswordInput, confirmPasswordError); return true;
}
function validateTerms() {
    if (!agreeTerms.checked) { showFieldError(agreeTerms, termsError, 'You must agree to the terms and conditions'); return false; }
    clearFieldError(agreeTerms, termsError); return true;
}
function validateForm() {
    return [validateFullName(), validateEmail(), validatePhone(),
            validatePassword(), validateConfirmPassword(), validateTerms()].every(Boolean);
}
function showFieldError(input, el, msg) { input.classList.add('is-invalid'); el.textContent = msg; el.style.display = 'block'; }
function clearFieldError(input, el)     { input.classList.remove('is-invalid'); el.textContent = ''; el.style.display = 'none'; }

// ---- Alert ----
function showAlert(msg, type = 'danger') {
    alertText.textContent = msg;
    alertMessage.className = `alert alert-${type} alert-dismissible fade show`;
    setTimeout(hideAlert, 5000);
}
function hideAlert() { alertMessage.classList.remove('show'); }

// ---- Register ----
async function handleRegister(e) {
    e.preventDefault();
    hideAlert();
    if (!validateForm()) { showAlert('Please fix the errors in the form'); return; }

    setLoadingState(true);
    const email = emailInput.value.trim();

    try {
        if (await checkEmailExists(email)) {
            showAlert('This email is already registered. Please use a different email or login.');
            setLoadingState(false);
            return;
        }
        const newUser = {
            name: fullNameInput.value.trim(),
            email,
            phone: phoneInput.value.trim(),
            password: passwordInput.value,
            role: 'patient',
            createdAt: new Date().toISOString()
        };
        const registered = await registerUser(newUser);
        if (registered) {
            const { password: _, ...safe } = registered;
            loginUser(safe);
            showAlert('Account created! Redirecting to dashboard…', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500);
        } else {
            showAlert('Registration failed. Please try again.');
            setLoadingState(false);
        }
    } catch (err) {
        console.error('Register error:', err);
        showAlert('Could not connect to the server. Make sure it is running (npm start) and try again.');
        setLoadingState(false);
    }
}
async function checkEmailExists(email) {
    const res = await fetch(`${USERS_ENDPOINT}?email=${encodeURIComponent(email)}`);
    if (!res.ok) throw new Error(`Server responded ${res.status}`);
    return (await res.json()).length > 0;
}
async function registerUser(data) {
    const res = await fetch(USERS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`Server responded ${res.status}`);
    return res.json();
}
function setLoadingState(loading) {
    registerBtn.disabled          = loading;
    registerBtnText.textContent   = loading ? 'Creating Account…' : 'Create Account';
    registerBtnSpinner.classList.toggle('d-none', !loading);
}
