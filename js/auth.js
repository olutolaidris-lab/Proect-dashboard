/**
 * ClinicCare - Authentication Module
 * Shared auth functions used by all pages in the unified app.
 *
 * Pages that need a logged-in user call requireAuth().
 * Login/register pages call preventAuthAccess() to skip if already logged in.
 *
 * Redirect paths are relative to the root of the site so they work
 * regardless of which sub-folder a page lives in.
 */

// ===================================
// Constants
// ===================================
const AUTH_STORAGE_KEY   = 'cliniccare_user';
const AUTH_TOKEN_KEY     = 'cliniccare_auth_token';
const AUTH_TIMESTAMP_KEY = 'cliniccare_auth_timestamp';

// 7-day session timeout
const SESSION_TIMEOUT = 7 * 24 * 60 * 60 * 1000;

// ===================================
// Core Auth Functions
// ===================================

function loginUser(user) {
    try {
        if (!user || !user.id || !user.email) {
            console.error('Invalid user object provided to loginUser');
            return false;
        }
        const sessionData = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role || 'patient',
            loginTime: new Date().toISOString()
        };
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionData));
        localStorage.setItem(AUTH_TIMESTAMP_KEY, Date.now().toString());
        localStorage.setItem(AUTH_TOKEN_KEY, generateAuthToken(user.id));
        return true;
    } catch (e) {
        console.error('loginUser error:', e);
        return false;
    }
}

function logoutUser(redirect = true) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_TIMESTAMP_KEY);
    if (redirect) {
        // Works from any folder depth
        window.location.href = _authRoot() + 'pages/login.html';
    }
}

function checkAuth() {
    try {
        const userData  = localStorage.getItem(AUTH_STORAGE_KEY);
        const token     = localStorage.getItem(AUTH_TOKEN_KEY);
        const timestamp = localStorage.getItem(AUTH_TIMESTAMP_KEY);
        if (!userData || !token || !timestamp) return false;

        const parsed = JSON.parse(userData);
        if (!parsed.id || !parsed.email) { logoutUser(false); return false; }

        if (Date.now() - parseInt(timestamp, 10) > SESSION_TIMEOUT) {
            logoutUser(false);
            return false;
        }

        if (token !== generateAuthToken(parsed.id)) {
            logoutUser(false);
            return false;
        }
        return true;
    } catch (e) {
        console.error('checkAuth error:', e);
        return false;
    }
}

function getCurrentUser() {
    if (!checkAuth()) return null;
    try {
        return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY));
    } catch (e) {
        return null;
    }
}

function updateCurrentUser(updatedData) {
    const current = getCurrentUser();
    if (!current) return false;
    const merged = { ...current, ...updatedData, id: current.id, email: current.email };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(merged));
    return true;
}

/**
 * Call on any page that requires a logged-in user.
 * Redirects to login if not authenticated.
 */
function requireAuth() {
    if (!checkAuth()) {
        window.location.href = _authRoot() + 'pages/login.html';
    }
}

/**
 * Call on login / register pages.
 * Redirects to dashboard if already logged in.
 */
function preventAuthAccess() {
    if (checkAuth()) {
        window.location.href = _authRoot() + 'pages/dashboard.html';
    }
}

// ===================================
// Helpers
// ===================================

function generateAuthToken(userId) {
    const ts = localStorage.getItem(AUTH_TIMESTAMP_KEY) || Date.now();
    return btoa(`${userId}-${ts}-cliniccare`);
}

/**
 * Figures out the path back to the site root from the current page.
 * pages/login.html  → '../'
 * index.html        → ''
 */
function _authRoot() {
    const depth = window.location.pathname.split('/').length - 2;
    return depth > 0 ? '../'.repeat(depth) : '';
}

function getSessionDuration() {
    const ts = localStorage.getItem(AUTH_TIMESTAMP_KEY);
    if (!ts) return 0;
    return Math.floor((Date.now() - parseInt(ts, 10)) / 60000);
}

function refreshSession() {
    if (checkAuth()) {
        localStorage.setItem(AUTH_TIMESTAMP_KEY, Date.now().toString());
        return true;
    }
    return false;
}

// ===================================
// Session Activity Monitor
// ===================================
function initSessionMonitor() {
    let lastActivity = Date.now();
    const THRESHOLD = 5 * 60 * 1000;
    ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach(ev => {
        document.addEventListener(ev, () => {
            const now = Date.now();
            if (now - lastActivity > THRESHOLD) { refreshSession(); lastActivity = now; }
        }, { passive: true });
    });
    setInterval(() => {
        if (!checkAuth()) logoutUser();
    }, 60000);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { if (checkAuth()) initSessionMonitor(); });
} else {
    if (checkAuth()) initSessionMonitor();
}
