/**
 * ClinicCare - Dashboard Page JavaScript (Sidebar Layout)
 * Handles dashboard data display and user interactions
 */

// ===================================
// DOM Elements
// ===================================
const userNameElement = document.getElementById('userName');
const welcomeTextElement = document.getElementById('welcomeText');
const sidebarNameElement = document.getElementById('sidebarName');
const sidebarEmailElement = document.getElementById('sidebarEmail');
const sidebarAvatarElement = document.getElementById('sidebarAvatar');
const logoutBtn = document.getElementById('logoutBtn');

// Stats elements
const totalAppointmentsElement = document.getElementById('totalAppointments');
const completedAppointmentsElement = document.getElementById('completedAppointments');
const pendingAppointmentsElement = document.getElementById('pendingAppointments');
const cancelledAppointmentsElement = document.getElementById('cancelledAppointments');

// ===================================
// Configuration
// ===================================
const API_URL = 'http://localhost:3000';

// ===================================
// Initialize Dashboard
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    // Require authentication - redirect to login if not authenticated
    requireAuth();
    
    // Get current user
    const user = getCurrentUser();
    
    if (user) {
        // Display user information
        displayUserInfo(user);
        
        // Load all dashboard data
        loadDashboardStats();
        loadUpcomingAppointments();
        loadRecentActivity();
    } else {
        // If no user found, redirect to login
        window.location.href = 'login.html';
    }
    
    // Setup event listeners
    setupEventListeners();
});

// ===================================
// Event Listeners
// ===================================

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Refresh session on any user activity
    document.addEventListener('click', () => {
        if (checkAuth()) {
            refreshSession();
        }
    });
}

/**
 * Handle logout
 */
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        logoutUser();
    }
}

// ===================================
// User Information Display
// ===================================

/**
 * Display user information on the dashboard
 * @param {Object} user - User object
 */
function displayUserInfo(user) {
    // Welcome header with user name
    if (userNameElement) {
        const firstName = user.name ? user.name.split(' ')[0] : 'User';
        userNameElement.textContent = firstName;
    }
    
    // Update welcome text with greeting
    if (welcomeTextElement) {
        const firstName = user.name ? user.name.split(' ')[0] : 'User';
        const greeting = getGreeting();
        welcomeTextElement.innerHTML = `${greeting}, <span id="userName">${firstName}</span>!`;
    }
    
    // Sidebar profile info
    if (sidebarNameElement) {
        sidebarNameElement.textContent = user.name || 'User';
    }
    
    if (sidebarEmailElement) {
        sidebarEmailElement.textContent = user.email || '';
    }
    
    if (sidebarAvatarElement) {
        const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2563EB&color=fff&bold=true&size=96`;
        sidebarAvatarElement.src = avatarUrl;
    }
}

/**
 * Get appropriate greeting based on time of day
 * @returns {string} - Greeting message
 */
function getGreeting() {
    const hour = new Date().getHours();
    
    if (hour < 12) {
        return 'Good Morning';
    } else if (hour < 18) {
        return 'Good Afternoon';
    } else {
        return 'Good Evening';
    }
}

// ===================================
// Dashboard Stats Loading
// ===================================

/**
 * Load dashboard statistics from API
 */
async function loadDashboardStats() {
    try {
        const user = getCurrentUser();
        if (!user) return;
        
        // Fetch user's appointments from API
        const response = await fetch(`${API_URL}/appointments?userId=${user.id}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch appointments');
        }
        
        const appointments = await response.json();
        
        // Calculate statistics
        const stats = {
            total: appointments.length,
            completed: appointments.filter(apt => apt.status === 'completed').length,
            pending: appointments.filter(apt => apt.status === 'pending').length,
            cancelled: appointments.filter(apt => apt.status === 'cancelled').length
        };
        
        // Animate counters
        if (totalAppointmentsElement) {
            animateCounter(totalAppointmentsElement, 0, stats.total, 1000);
        }
        
        if (completedAppointmentsElement) {
            animateCounter(completedAppointmentsElement, 0, stats.completed, 1000);
        }
        
        if (pendingAppointmentsElement) {
            animateCounter(pendingAppointmentsElement, 0, stats.pending, 1000);
        }
        
        if (cancelledAppointmentsElement) {
            animateCounter(cancelledAppointmentsElement, 0, stats.cancelled, 1000);
        }
        
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        // Show fallback data if API fails
        showNotification('Unable to load statistics. Please check if the server is running.', 'warning');
    }
}

/**
 * Animate counter from start to end
 * @param {HTMLElement} element - Element to update
 * @param {number} start - Start value
 * @param {number} end - End value
 * @param {number} duration - Animation duration in ms
 */
function animateCounter(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        
        element.textContent = Math.floor(current);
    }, 16);
}

// ===================================
// Appointments Loading
// ===================================

/**
 * Load upcoming appointments from API
 */
async function loadUpcomingAppointments() {
    try {
        const user = getCurrentUser();
        if (!user) return;
        
        // Fetch user's appointments
        const appointmentsResponse = await fetch(`${API_URL}/appointments?userId=${user.id}&status=upcoming&_sort=date&_order=asc`);
        const appointments = await appointmentsResponse.json();
        
        // Fetch doctors data
        const doctorsResponse = await fetch(`${API_URL}/doctors`);
        const doctors = await doctorsResponse.json();
        
        // Get appointments list container
        const appointmentsList = document.querySelector('.appointments-list');
        if (!appointmentsList || appointments.length === 0) return;
        
        // Clear existing content
        appointmentsList.innerHTML = '';
        
        // Display first 2 upcoming appointments
        appointments.slice(0, 2).forEach(appointment => {
            const doctor = doctors.find(d => d.id === appointment.doctorId);
            const appointmentDate = new Date(appointment.date);
            
            const appointmentHTML = `
                <div class="appointment-item">
                    <div class="appointment-date">
                        <span class="day">${appointmentDate.getDate()}</span>
                        <span class="month">${appointmentDate.toLocaleString('en', { month: 'short' })}</span>
                    </div>
                    <div class="appointment-details">
                        <h4>${appointment.title}</h4>
                        <p><i class="bi bi-person-fill"></i> ${doctor ? doctor.name : 'Doctor'}</p>
                        <p><i class="bi bi-clock-fill"></i> ${appointment.time} - ${appointment.endTime}</p>
                    </div>
                    <button class="btn-join" onclick="showNotification('Video call feature coming soon!', 'info')">Join</button>
                </div>
            `;
            
            appointmentsList.innerHTML += appointmentHTML;
        });
        
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

/**
 * Load recent activity from appointments
 */
async function loadRecentActivity() {
    try {
        const user = getCurrentUser();
        if (!user) return;
        
        // Fetch user's recent appointments
        const response = await fetch(`${API_URL}/appointments?userId=${user.id}&_sort=createdAt&_order=desc&_limit=3`);
        const appointments = await response.json();
        
        // Get activity list container
        const activityList = document.querySelector('.activity-list');
        if (!activityList) return;
        
        // Clear existing content
        activityList.innerHTML = '';
        
        // Display activities
        appointments.forEach(appointment => {
            const iconMap = {
                'upcoming': { icon: 'calendar-check-fill', color: 'blue', text: 'Appointment Scheduled' },
                'completed': { icon: 'check-circle-fill', color: 'green', text: 'Appointment Completed' },
                'pending': { icon: 'clock-fill', color: 'orange', text: 'Appointment Pending' },
                'cancelled': { icon: 'x-circle-fill', color: 'red', text: 'Appointment Cancelled' }
            };
            
            const activity = iconMap[appointment.status] || iconMap['pending'];
            const timeAgo = getRelativeTime(appointment.createdAt);
            
            const activityHTML = `
                <div class="activity-item">
                    <div class="activity-icon ${activity.color}">
                        <i class="bi bi-${activity.icon}"></i>
                    </div>
                    <div class="activity-details">
                        <h4>${activity.text}</h4>
                        <p>${appointment.title}</p>
                        <span class="time">${timeAgo}</span>
                    </div>
                </div>
            `;
            
            activityList.innerHTML += activityHTML;
        });
        
    } catch (error) {
        console.error('Error loading recent activity:', error);
    }
}

/**
 * Get relative time string
 * @param {string} dateString - ISO date string
 * @returns {string} - Relative time (e.g., "2 hours ago")
 */
function getRelativeTime(dateString) {
    const now = new Date();
    const past = new Date(dateString);
    const diffInMs = now - past;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    
    if (diffInMinutes < 1) {
        return 'Just now';
    } else if (diffInMinutes < 60) {
        return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    } else if (diffInHours < 24) {
        return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else if (diffInDays < 7) {
        return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    } else {
        return past.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
}

// ===================================
// Utility Functions
// ===================================

/**
 * Show notification
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, error, info, warning)
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3`;
    notification.style.zIndex = '9999';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // Add to body
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// ===================================
// Session Monitoring
// ===================================

/**
 * Check session periodically
 */
setInterval(() => {
    if (!checkAuth()) {
        showNotification('Your session has expired. Please login again.', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    }
}, 60000); // Check every minute

// ===================================
// Page Visibility API
// ===================================

/**
 * Refresh data when page becomes visible
 */
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && checkAuth()) {
        const user = getCurrentUser();
        if (user) {
            displayUserInfo(user);
            loadDashboardStats();
            loadUpcomingAppointments();
            loadRecentActivity();
        }
    }
});
