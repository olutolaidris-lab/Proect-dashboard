/**
 * ClinicCare - Login Page Logic
 * Used by pages/login.html
 * API calls go to /api/users (unified json-server endpoint)
 */

const API_URL       = 'http://localhost:3000';
const USERS_ENDPOINT = `${API_URL}/api/users`;

// DOM refs
const loginForm        = document.getElementById('loginForm');
const emailInput       = document.getElementById('email');
const passwordInput    = document.getElementById('password');
const rememberMe       = document.getElementById('rememberMe');
const togglePasswordBtn= document.getElementById('togglePassword');
const toggleIcon       = document.getElementById('toggleIcon');
const loginBtn         = document.getElementById('loginBtn');
const loginBtnText     = document.getElementById('loginBtnText');
const loginBtnSpinner  = document.getElementById('loginBtnSpinner');
const alertMessage     = document.getElementById('alertMessage');
const alertText        = document.getElementById('alertText');
const emailError       = document.getElementById('emailError');
const passwordError    = document.getElementById('passwordError');

document.addEventListener('DOMContentLoaded', () => {
    // Redirect if already logged in
    preventAuthAccess();

    loadRememberedEmail();

    loginForm.addEventListener('submit', handleLogin);
    togglePasswordBtn.addEventListener('click', togglePasswordVisibility);
    emailInput.addEventListener('blur', validateEmail);
    passwordInput.addEventListener('blur', validatePassword);
    emailInput.addEventListener('input', () => clearFieldError(emailInput, emailError));
    passwordInput.addEventListener('input', () => clearFieldError(passwordInput, passwordError));
});

// ---- Password toggle ----
function togglePasswordVisibility() {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    toggleIcon.classList.toggle('bi-eye',      type === 'password');
    toggleIcon.classList.toggle('bi-eye-slash', type === 'text');
}

// ---- Validation ----
function validateEmail() {
    const v = emailInput.value.trim();
    if (!v) { showFieldError(emailInput, emailError, 'Email address is required'); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { showFieldError(emailInput, emailError, 'Please enter a valid email address'); return false; }
    clearFieldError(emailInput, emailError); return true;
}
function validatePassword() {
    const v = passwordInput.value;
    if (!v)       { showFieldError(passwordInput, passwordError, 'Password is required'); return false; }
    if (v.length < 6) { showFieldError(passwordInput, passwordError, 'Password must be at least 6 characters'); return false; }
    clearFieldError(passwordInput, passwordError); return true;
}
function validateForm() { return validateEmail() & validatePassword(); }

function showFieldError(input, el, msg) { input.classList.add('is-invalid'); el.textContent = msg; el.style.display = 'block'; }
function clearFieldError(input, el)     { input.classList.remove('is-invalid'); el.textContent = ''; el.style.display = 'none'; }

// ---- Alert ----
function showAlert(msg, type = 'danger') {
    alertText.textContent = msg;
    alertMessage.className = `alert alert-${type} alert-dismissible fade show`;
    setTimeout(hideAlert, 5000);
}
function hideAlert() { alertMessage.classList.remove('show'); }

// ---- Remember me ----
function loadRememberedEmail() {
    const saved = localStorage.getItem('rememberedEmail');
    if (saved) { emailInput.value = saved; rememberMe.checked = true; }
}
function saveRememberedEmail() {
    if (rememberMe.checked) { localStorage.setItem('rememberedEmail', emailInput.value.trim()); }
    else { localStorage.removeItem('rememberedEmail'); }
}

// ---- Login ----
async function handleLogin(e) {
    e.preventDefault();
    hideAlert();
    if (!validateForm()) return;

    const email    = emailInput.value.trim();
    const password = passwordInput.value;
    setLoadingState(true);

    try {
        const user = await authenticateUser(email, password);
        if (user) {
            saveRememberedEmail();
            loginUser(user);
            showAlert('Login successful! Redirecting…', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
        } else {
            showAlert('Invalid email or password. Please try again.');
            setLoadingState(false);
        }
    } catch (err) {
        console.error('Login error:', err);
        showAlert('Could not connect to the server. Make sure it is running (npm start) and try again.');
        setLoadingState(false);
    }
}

async function authenticateUser(email, password) {
    const res = await fetch(`${USERS_ENDPOINT}?email=${encodeURIComponent(email)}`);
    if (!res.ok) throw new Error(`Server responded ${res.status}`);
    const users = await res.json();
    if (users.length > 0 && users[0].password === password) {
        const { password: _, ...safe } = users[0];
        return safe;
    }
    return null;
}

function setLoadingState(loading) {
    loginBtn.disabled       = loading;
    loginBtnText.textContent = loading ? 'Logging in…' : 'Login';
    loginBtnSpinner.classList.toggle('d-none', !loading);
}
