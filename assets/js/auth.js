/**
 * ClinicCare - Authentication Module
 * Reusable authentication functions for user management
 */

// ===================================
// Constants
// ===================================
const AUTH_STORAGE_KEY = 'cliniccare_user';
const AUTH_TOKEN_KEY = 'cliniccare_auth_token';
const AUTH_TIMESTAMP_KEY = 'cliniccare_auth_timestamp';

// Session timeout: 7 days (in milliseconds) - plenty of time for development
const SESSION_TIMEOUT = 7 * 24 * 60 * 60 * 1000;

// ===================================
// Authentication Functions
// ===================================

/**
 * Login user - Save user data to localStorage
 * @param {Object} user - User object from authentication
 * @returns {boolean} - True if successful, false otherwise
 */
function loginUser(user) {
    try {
        if (!user || !user.id || !user.email) {
            console.error('Invalid user object provided to loginUser');
            return false;
        }
        
        // Create user session data
        const sessionData = {
            id: user.id,
            name: user.name,
            email: user.email,
            loginTime: new Date().toISOString()
        };
        
        // Save user data to localStorage
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionData));
        
        // Generate and save a simple auth token (timestamp-based)
        const authToken = generateAuthToken(user.id);
        localStorage.setItem(AUTH_TOKEN_KEY, authToken);
        
        // Save authentication timestamp
        localStorage.setItem(AUTH_TIMESTAMP_KEY, Date.now().toString());
        
        console.log('User logged in successfully:', user.email);
        return true;
    } catch (error) {
        console.error('Error saving user session:', error);
        return false;
    }
}

/**
 * Logout user - Remove user data from localStorage
 * @param {boolean} redirect - Whether to redirect to login page (default: true)
 */
function logoutUser(redirect = true) {
    try {
        // Get user email before clearing for logging
        const user = getCurrentUser();
        const userEmail = user ? user.email : 'Unknown';
        
        // Clear all authentication data from localStorage
        localStorage.removeItem(AUTH_STORAGE_KEY);
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_TIMESTAMP_KEY);
        
        console.log('User logged out successfully:', userEmail);
        
        // Redirect to login page if specified
        if (redirect) {
            window.location.href = 'login.html';
        }
    } catch (error) {
        console.error('Error during logout:', error);
        
        // Force redirect even if error occurs
        if (redirect) {
            window.location.href = 'login.html';
        }
    }
}

/**
 * Check if user is authenticated
 * @returns {boolean} - True if authenticated, false otherwise
 */
function checkAuth() {
    try {
        // Get user data from localStorage
        const userDataString = localStorage.getItem(AUTH_STORAGE_KEY);
        const authToken = localStorage.getItem(AUTH_TOKEN_KEY);
        const authTimestamp = localStorage.getItem(AUTH_TIMESTAMP_KEY);
        
        // Check if all required data exists
        if (!userDataString || !authToken || !authTimestamp) {
            return false;
        }
        
        // Parse user data
        const userData = JSON.parse(userDataString);
        
        // Validate user data structure
        if (!userData.id || !userData.email) {
            console.warn('Invalid user data structure');
            logoutUser(false);
            return false;
        }
        
        // Check session timeout
        const currentTime = Date.now();
        const loginTime = parseInt(authTimestamp, 10);
        
        if (currentTime - loginTime > SESSION_TIMEOUT) {
            console.warn('Session expired');
            logoutUser(false);
            return false;
        }
        
        // Validate auth token
        const expectedToken = generateAuthToken(userData.id);
        if (authToken !== expectedToken) {
            console.warn('Invalid auth token');
            logoutUser(false);
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('Error checking authentication:', error);
        return false;
    }
}

/**
 * Get current logged-in user
 * @returns {Object|null} - User object if authenticated, null otherwise
 */
function getCurrentUser() {
    try {
        if (!checkAuth()) {
            return null;
        }
        
        const userDataString = localStorage.getItem(AUTH_STORAGE_KEY);
        return JSON.parse(userDataString);
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

/**
 * Update current user data in localStorage
 * @param {Object} updatedData - Updated user data
 * @returns {boolean} - True if successful, false otherwise
 */
function updateCurrentUser(updatedData) {
    try {
        const currentUser = getCurrentUser();
        
        if (!currentUser) {
            console.error('No user is currently logged in');
            return false;
        }
        
        // Merge updated data with existing data
        const updatedUser = {
            ...currentUser,
            ...updatedData,
            id: currentUser.id, // Preserve user ID
            email: currentUser.email // Preserve email
        };
        
        // Save updated user data
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));
        
        console.log('User data updated successfully');
        return true;
    } catch (error) {
        console.error('Error updating user data:', error);
        return false;
    }
}

/**
 * Require authentication - Redirect to login if not authenticated
 * Call this function on protected pages
 */
function requireAuth() {
    if (!checkAuth()) {
        console.warn('Authentication required. Redirecting to login...');
        window.location.href = 'login.html';
    }
}

/**
 * Prevent authenticated users from accessing auth pages
 * Call this function on login/register pages
 */
function preventAuthAccess() {
    if (checkAuth()) {
        console.log('User already authenticated. Redirecting to dashboard...');
        window.location.href = 'dashboard.html';
    }
}

/**
 * Get session duration in minutes
 * @returns {number} - Session duration in minutes
 */
function getSessionDuration() {
    try {
        const authTimestamp = localStorage.getItem(AUTH_TIMESTAMP_KEY);
        
        if (!authTimestamp) {
            return 0;
        }
        
        const loginTime = parseInt(authTimestamp, 10);
        const currentTime = Date.now();
        const duration = currentTime - loginTime;
        
        return Math.floor(duration / (1000 * 60)); // Convert to minutes
    } catch (error) {
        console.error('Error calculating session duration:', error);
        return 0;
    }
}

/**
 * Check if session is about to expire (within 5 minutes)
 * @returns {boolean} - True if session is about to expire
 */
function isSessionExpiringSoon() {
    try {
        const authTimestamp = localStorage.getItem(AUTH_TIMESTAMP_KEY);
        
        if (!authTimestamp) {
            return false;
        }
        
        const loginTime = parseInt(authTimestamp, 10);
        const currentTime = Date.now();
        const timeRemaining = SESSION_TIMEOUT - (currentTime - loginTime);
        
        // Check if less than 5 minutes remaining
        return timeRemaining < (5 * 60 * 1000) && timeRemaining > 0;
    } catch (error) {
        console.error('Error checking session expiry:', error);
        return false;
    }
}

/**
 * Refresh session timestamp
 * Call this to extend the user's session
 */
function refreshSession() {
    try {
        if (checkAuth()) {
            localStorage.setItem(AUTH_TIMESTAMP_KEY, Date.now().toString());
            console.log('Session refreshed successfully');
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error refreshing session:', error);
        return false;
    }
}

// ===================================
// Utility Functions
// ===================================

/**
 * Generate a simple auth token based on user ID and timestamp
 * In production, use a more secure token generation method
 * @param {number|string} userId - User ID
 * @returns {string} - Generated token
 */
function generateAuthToken(userId) {
    const timestamp = localStorage.getItem(AUTH_TIMESTAMP_KEY) || Date.now();
    const tokenString = `${userId}-${timestamp}-cliniccare`;
    
    // Simple base64 encoding (not secure, for demonstration only)
    return btoa(tokenString);
}

/**
 * Format date for display
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date
 */
function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        console.error('Error formatting date:', error);
        return 'Invalid Date';
    }
}

// ===================================
// Session Activity Monitor
// ===================================

/**
 * Initialize session activity monitor
 * Automatically refresh session on user activity
 */
function initSessionMonitor() {
    // Refresh session on user activity
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    
    let lastActivity = Date.now();
    const ACTIVITY_THRESHOLD = 5 * 60 * 1000; // 5 minutes
    
    events.forEach(event => {
        document.addEventListener(event, () => {
            const now = Date.now();
            
            // Only refresh if enough time has passed since last activity
            if (now - lastActivity > ACTIVITY_THRESHOLD) {
                refreshSession();
                lastActivity = now;
            }
        }, { passive: true });
    });
    
    // Check session expiry every minute
    setInterval(() => {
        if (checkAuth()) {
            if (isSessionExpiringSoon()) {
                console.warn('Session expiring soon');
                // You can show a warning modal here
            }
        } else {
            // Session expired, logout
            logoutUser();
        }
    }, 60 * 1000); // Check every minute
}

// ===================================
// Auto-initialize on protected pages
// ===================================

// Initialize session monitor when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (checkAuth()) {
            initSessionMonitor();
        }
    });
} else {
    if (checkAuth()) {
        initSessionMonitor();
    }
}

// ===================================
// Export functions for use in other scripts
// ===================================

// Note: These functions are available globally
// Usage examples:
// - loginUser(userData)
// - logoutUser()
// - checkAuth()
// - getCurrentUser()
// - requireAuth()
// - preventAuthAccess()
