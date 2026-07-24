/**
 * ClinicCare - Dashboard Page JavaScript (Enhanced Version)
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
const totalDoctorsElement = document.getElementById('totalDoctors');
const totalPatientsElement = document.getElementById('totalPatients');
const totalAppointmentsElement = document.getElementById('totalAppointments');
const completedAppointmentsElement = document.getElementById('completedAppointments');
const upcomingAppointmentsElement = document.getElementById('upcomingAppointments');
const pendingAppointmentsElement = document.getElementById('pendingAppointments');
const cancelledAppointmentsElement = document.getElementById('cancelledAppointments');
const todayAppointmentsElement = document.getElementById('todayAppointments');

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
        loadRecentAppointmentsTable();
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
        
        // Fetch all data in parallel
        const [appointmentsResponse, doctorsResponse, usersResponse] = await Promise.all([
            fetch(`${API_URL}/appointments?userId=${user.id}`),
            fetch(`${API_URL}/doctors`),
            fetch(`${API_URL}/users?role=patient`)
        ]);
        
        if (!appointmentsResponse.ok || !doctorsResponse.ok || !usersResponse.ok) {
            throw new Error('Failed to fetch data');
        }
        
        const appointments = await appointmentsResponse.json();
        const doctors = await doctorsResponse.json();
        const patients = await usersResponse.json();
        
        // Get today's date
        const today = new Date().toISOString().split('T')[0];
        
        // Calculate statistics
        const stats = {
            totalDoctors: doctors.length,
            totalPatients: patients.length,
            total: appointments.length,
            completed: appointments.filter(apt => apt.status === 'completed').length,
            upcoming: appointments.filter(apt => apt.status === 'upcoming').length,
            pending: appointments.filter(apt => apt.status === 'pending').length,
            cancelled: appointments.filter(apt => apt.status === 'cancelled').length,
            today: appointments.filter(apt => apt.date === today).length
        };
        
        // Animate counters
        if (totalDoctorsElement) {
            animateCounter(totalDoctorsElement, 0, stats.totalDoctors, 1000);
        }
        
        if (totalPatientsElement) {
            animateCounter(totalPatientsElement, 0, stats.totalPatients, 1000);
        }
        
        if (totalAppointmentsElement) {
            animateCounter(totalAppointmentsElement, 0, stats.total, 1000);
        }
        
        if (completedAppointmentsElement) {
            animateCounter(completedAppointmentsElement, 0, stats.completed, 1000);
        }
        
        if (upcomingAppointmentsElement) {
            animateCounter(upcomingAppointmentsElement, 0, stats.upcoming, 1000);
        }
        
        if (pendingAppointmentsElement) {
            animateCounter(pendingAppointmentsElement, 0, stats.pending, 1000);
        }
        
        if (cancelledAppointmentsElement) {
            animateCounter(cancelledAppointmentsElement, 0, stats.cancelled, 1000);
        }
        
        if (todayAppointmentsElement) {
            animateCounter(todayAppointmentsElement, 0, stats.today, 1000);
        }
        
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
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

// ===================================
// Recent Appointments Table
// ===================================

/**
 * Load recent appointments table
 */
async function loadRecentAppointmentsTable() {
    try {
        const user = getCurrentUser();
        if (!user) return;
        
        // Fetch appointments, doctors, and user data
        const [appointmentsResponse, doctorsResponse, usersResponse] = await Promise.all([
            fetch(`${API_URL}/appointments?userId=${user.id}&_sort=date&_order=desc&_limit=10`),
            fetch(`${API_URL}/doctors`),
            fetch(`${API_URL}/users`)
        ]);
        
        const appointments = await appointmentsResponse.json();
        const doctors = await doctorsResponse.json();
        const users = await usersResponse.json();
        
        const tableBody = document.getElementById('appointmentsTableBody');
        if (!tableBody) return;
        
        // Clear loading state
        tableBody.innerHTML = '';
        
        if (appointments.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center">
                        <div class="empty-state-table">
                            <i class="bi bi-calendar-x"></i>
                            <p>No appointments found</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }
        
        // Display appointments
        appointments.forEach(appointment => {
            const doctor = doctors.find(d => d.id === appointment.doctorId);
            const patient = users.find(u => u.id === appointment.userId);
            
            const row = `
                <tr>
                    <td>#${appointment.id}</td>
                    <td>${patient ? patient.name : 'Unknown'}</td>
                    <td>${doctor ? doctor.name : 'Unknown'}</td>
                    <td>${appointment.type || 'General'}</td>
                    <td>${formatDate(appointment.date)}</td>
                    <td>${appointment.time}</td>
                    <td><span class="status-badge ${appointment.status}">${appointment.status}</span></td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn view" onclick="viewAppointment(${appointment.id})" title="View">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="action-btn edit" onclick="editAppointment(${appointment.id})" title="Edit">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="action-btn delete" onclick="deleteAppointment(${appointment.id})" title="Delete">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            
            tableBody.innerHTML += row;
        });
        
    } catch (error) {
        console.error('Error loading appointments table:', error);
        const tableBody = document.getElementById('appointmentsTableBody');
        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-danger">
                        <i class="bi bi-exclamation-triangle"></i>
                        Error loading appointments. Please check if server is running.
                    </td>
                </tr>
            `;
        }
    }
}

// ===================================
// Table Action Functions
// ===================================

/**
 * View appointment details
 */
function viewAppointment(id) {
    showNotification(`Viewing appointment #${id}. Full view coming soon!`, 'info');
}

/**
 * Edit appointment
 */
function editAppointment(id) {
    showNotification(`Edit appointment #${id}. Edit form coming soon!`, 'info');
}

/**
 * Delete appointment
 */
async function deleteAppointment(id) {
    if (!confirm('Are you sure you want to delete this appointment?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/appointments/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Appointment deleted successfully!', 'success');
            // Reload table and stats
            loadRecentAppointmentsTable();
            loadDashboardStats();
        } else {
            throw new Error('Failed to delete');
        }
    } catch (error) {
        console.error('Error deleting appointment:', error);
        showNotification('Failed to delete appointment. Please try again.', 'error');
    }
}

// ===================================
// Utility Functions
// ===================================

/**
 * Format date for display
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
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
 * Check session periodically (every 5 minutes)
 */
setInterval(() => {
    if (!checkAuth()) {
        // Only logout if session is truly expired, not just on any check failure
        console.warn('Session check failed, redirecting to login');
        window.location.href = 'login.html';
    }
}, 300000); // Check every 5 minutes instead of every minute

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
            loadRecentAppointmentsTable();
        }
    }
});
