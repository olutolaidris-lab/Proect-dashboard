/**
 * ClinicCare - Modern Dashboard JavaScript
 * Handles dashboard data, charts, and interactions
 */

// ===================================
// Configuration
// ===================================
const API_URL = 'http://localhost:3000';

// ===================================
// DOM Elements
// ===================================
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const logoutBtn = document.getElementById('logoutBtn');
const userNameElement = document.getElementById('userName');
const userFullNameElement = document.getElementById('userFullName');
const userAvatar = document.getElementById('userAvatar');

// Stat elements
const totalPatientsElement = document.getElementById('totalPatients');
const todayAppointmentsElement = document.getElementById('todayAppointments');
const doctorsAvailableElement = document.getElementById('doctorsAvailable');
const revenueElement = document.getElementById('revenue');

// ===================================
// Initialize Dashboard
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    // Require authentication
    requireAuth();
    
    // Get current user
    const user = getCurrentUser();
    
    if (user) {
        displayUserInfo(user);
        loadDashboardData();
        initializeCharts();
        setupEventListeners();
    } else {
        window.location.href = 'login.html';
    }
});

// ===================================
// User Information Display
// ===================================
function displayUserInfo(user) {
    const firstName = user.name ? user.name.split(' ')[0] : 'User';
    
    if (userNameElement) {
        userNameElement.textContent = firstName;
    }
    
    if (userFullNameElement) {
        userFullNameElement.textContent = user.name || 'User';
    }
    
    if (userAvatar) {
        const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2563EB&color=fff&bold=true&size=128`;
        userAvatar.src = avatarUrl;
    }
}

// ===================================
// Event Listeners
// ===================================
function setupEventListeners() {
    // Mobile menu toggle
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
    
    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to logout?')) {
                logoutUser();
            }
        });
    }
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1200) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

// ===================================
// Load Dashboard Data
// ===================================
async function loadDashboardData() {
    try {
        const user = getCurrentUser();
        if (!user) return;
        
        // Fetch all data in parallel
        const [appointments, doctors, users] = await Promise.all([
            fetch(`${API_URL}/appointments`).then(r => r.json()),
            fetch(`${API_URL}/doctors`).then(r => r.json()),
            fetch(`${API_URL}/users?role=patient`).then(r => r.json())
        ]);
        
        // Update statistics
        updateStatistics(appointments, doctors, users);
        
        // Load today's schedule
        loadTodaySchedule(appointments, doctors, users);
        
        // Load upcoming appointments
        loadUpcomingAppointments(appointments, doctors);
        
        // Load doctor availability
        loadDoctorAvailability(doctors);
        
        // Load recent patients
        loadRecentPatients(users, doctors, appointments);
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification('Failed to load dashboard data', 'error');
    }
}

// ===================================
// Update Statistics
// ===================================
function updateStatistics(appointments, doctors, users) {
    const today = new Date().toISOString().split('T')[0];
    
    // Total Patients
    if (totalPatientsElement) {
        animateCounter(totalPatientsElement, 0, users.length, 1000);
    }
    
    // Today's Appointments
    const todayAppts = appointments.filter(apt => apt.date === today);
    if (todayAppointmentsElement) {
        animateCounter(todayAppointmentsElement, 0, todayAppts.length, 1000);
    }
    
    // Doctors Available (assuming all doctors for now)
    if (doctorsAvailableElement) {
        animateCounter(doctorsAvailableElement, 0, doctors.length, 1000);
    }
    
    // Revenue (mock calculation: appointments * $100)
    if (revenueElement) {
        const revenue = appointments.length * 100;
        animateCounter(revenueElement, 0, revenue, 1000, true);
    }
}

// ===================================
// Animate Counter
// ===================================
function animateCounter(element, start, end, duration, isDollar = false) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        
        const value = Math.floor(current);
        element.textContent = isDollar ? `$${value.toLocaleString()}` : value.toLocaleString();
    }, 16);
}

// ===================================
// Load Today's Schedule
// ===================================
function loadTodaySchedule(appointments, doctors, users) {
    const tbody = document.getElementById('todayScheduleBody');
    if (!tbody) return;
    
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter(apt => apt.date === today).slice(0, 10);
    
    if (todayAppts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-5">
                    <i class="bi bi-calendar-x" style="font-size: 3rem; color: var(--text-light);"></i>
                    <p class="mt-2 text-secondary">No appointments scheduled for today</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = todayAppts.map(apt => {
        const doctor = doctors.find(d => d.id === apt.doctorId);
        const patient = users.find(u => u.id === apt.userId);
        
        return `
            <tr>
                <td><strong>${apt.time}</strong></td>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(patient?.name || 'Patient')}&size=40&background=2563EB&color=fff" 
                             class="patient-avatar" alt="${patient?.name || 'Patient'}">
                        <span>${patient?.name || 'Unknown Patient'}</span>
                    </div>
                </td>
                <td>${doctor?.name || 'Unknown Doctor'}</td>
                <td>${doctor?.specialization || 'General'}</td>
                <td><span class="status-badge ${apt.status}">${apt.status}</span></td>
                <td>
                    <div class="table-actions">
                        <button class="action-icon-btn view" onclick="viewAppointment(${apt.id})">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="action-icon-btn edit" onclick="editAppointment(${apt.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// ===================================
// Load Upcoming Appointments
// ===================================
function loadUpcomingAppointments(appointments, doctors) {
    const container = document.getElementById('upcomingAppointments');
    if (!container) return;
    
    const upcoming = appointments
        .filter(apt => apt.status === 'upcoming')
        .slice(0, 4);
    
    if (upcoming.length === 0) {
        container.innerHTML = '<p class="text-secondary text-center py-4">No upcoming appointments</p>';
        return;
    }
    
    container.innerHTML = upcoming.map(apt => {
        const doctor = doctors.find(d => d.id === apt.doctorId);
        const date = new Date(apt.date);
        
        return `
            <div class="appointment-card-item">
                <div class="appointment-card-header">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(doctor?.name || 'Doctor')}&size=44&background=2563EB&color=fff" 
                         alt="${doctor?.name || 'Doctor'}">
                    <div class="appointment-card-info">
                        <h4>${apt.title}</h4>
                        <p>${doctor?.name || 'Unknown Doctor'}</p>
                    </div>
                </div>
                <div class="appointment-card-meta">
                    <div>
                        <i class="bi bi-calendar"></i>
                        <span>${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div>
                        <i class="bi bi-clock"></i>
                        <span>${apt.time}</span>
                    </div>
                    <div>
                        <i class="bi bi-building"></i>
                        <span>${doctor?.specialization || 'General'}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ===================================
// Load Doctor Availability
// ===================================
function loadDoctorAvailability(doctors) {
    const container = document.getElementById('doctorList');
    if (!container) return;
    
    const statuses = ['available', 'busy', 'off-duty'];
    
    container.innerHTML = doctors.slice(0, 5).map((doctor, index) => {
        const status = statuses[index % 3];
        
        return `
            <div class="doctor-item">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&size=48&background=2563EB&color=fff" 
                     class="doctor-avatar" alt="${doctor.name}">
                <div class="doctor-info">
                    <h4>${doctor.name}</h4>
                    <p>${doctor.specialization}</p>
                </div>
                <span class="doctor-status ${status}">${status.replace('-', ' ')}</span>
            </div>
        `;
    }).join('');
}

// ===================================
// Load Recent Patients
// ===================================
function loadRecentPatients(users, doctors, appointments) {
    const tbody = document.getElementById('recentPatientsBody');
    if (!tbody) return;
    
    tbody.innerHTML = users.slice(0, 8).map(patient => {
        const patientAppts = appointments.filter(a => a.userId === patient.id);
        const latestAppt = patientAppts[patientAppts.length - 1];
        const doctor = latestAppt ? doctors.find(d => d.id === latestAppt.doctorId) : null;
        
        // Generate random age and gender for demo
        const age = Math.floor(Math.random() * 60) + 20;
        const gender = Math.random() > 0.5 ? 'Male' : 'Female';
        const phone = patient.phone || '+1234567890';
        
        return `
            <tr>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(patient.name)}&size=40&background=2563EB&color=fff" 
                             class="patient-avatar" alt="${patient.name}">
                        <span><strong>${patient.name}</strong></span>
                    </div>
                </td>
                <td>${age}</td>
                <td>${gender}</td>
                <td>${phone}</td>
                <td>${doctor?.name || 'Not assigned'}</td>
                <td>${latestAppt ? new Date(latestAppt.date).toLocaleDateString() : 'N/A'}</td>
                <td>
                    <span class="status-badge ${latestAppt?.status || 'pending'}">${latestAppt?.status || 'pending'}</span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="action-icon-btn view" onclick="viewPatient(${patient.id})">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="action-icon-btn edit" onclick="editPatient(${patient.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="action-icon-btn delete" onclick="deletePatient(${patient.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// ===================================
// Initialize Charts
// ===================================
function initializeCharts() {
    createAppointmentsChart();
    createDepartmentChart();
    createSparklines();
}

// Appointments Chart
function createAppointmentsChart() {
    const ctx = document.getElementById('appointmentsChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Appointments',
                data: [12, 19, 15, 25, 22, 18, 20],
                borderColor: '#2563EB',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#E2E8F0'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Department Chart
function createDepartmentChart() {
    const ctx = document.getElementById('departmentChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General'],
            datasets: [{
                data: [30, 25, 20, 15, 10],
                backgroundColor: [
                    '#2563EB',
                    '#10B981',
                    '#F59E0B',
                    '#8B5CF6',
                    '#14B8A6'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

// Sparkline Charts
function createSparklines() {
    const sparklineConfig = {
        type: 'line',
        options: {
            responsive: false,
            plugins: { legend: { display: false } },
            scales: { x: { display: false }, y: { display: false } },
            elements: { point: { radius: 0 } }
        }
    };
    
    // Patients Sparkline
    const patientsCtx = document.getElementById('patientsSparkline');
    if (patientsCtx) {
        new Chart(patientsCtx, {
            ...sparklineConfig,
            data: {
                labels: ['1', '2', '3', '4', '5', '6', '7'],
                datasets: [{
                    data: [4, 6, 5, 7, 8, 9, 10],
                    borderColor: '#2563EB',
                    borderWidth: 2,
                    tension: 0.4
                }]
            }
        });
    }
    
    // Appointments Sparkline
    const appointmentsCtx = document.getElementById('appointmentsSparkline');
    if (appointmentsCtx) {
        new Chart(appointmentsCtx, {
            ...sparklineConfig,
            data: {
                labels: ['1', '2', '3', '4', '5', '6', '7'],
                datasets: [{
                    data: [3, 5, 4, 6, 7, 6, 8],
                    borderColor: '#10B981',
                    borderWidth: 2,
                    tension: 0.4
                }]
            }
        });
    }
    
    // Doctors Sparkline
    const doctorsCtx = document.getElementById('doctorsSparkline');
    if (doctorsCtx) {
        new Chart(doctorsCtx, {
            ...sparklineConfig,
            data: {
                labels: ['1', '2', '3', '4', '5', '6', '7'],
                datasets: [{
                    data: [3, 3, 3, 3, 3, 3, 3],
                    borderColor: '#F59E0B',
                    borderWidth: 2,
                    tension: 0.4
                }]
            }
        });
    }
    
    // Revenue Sparkline
    const revenueCtx = document.getElementById('revenueSparkline');
    if (revenueCtx) {
        new Chart(revenueCtx, {
            ...sparklineConfig,
            data: {
                labels: ['1', '2', '3', '4', '5', '6', '7'],
                datasets: [{
                    data: [500, 600, 550, 700, 800, 750, 900],
                    borderColor: '#8B5CF6',
                    borderWidth: 2,
                    tension: 0.4
                }]
            }
        });
    }
}

// ===================================
// Action Functions
// ===================================
function viewAppointment(id) {
    showNotification(`Viewing appointment #${id}. Full view coming soon!`, 'info');
}

function editAppointment(id) {
    showNotification(`Editing appointment #${id}. Edit form coming soon!`, 'info');
}

function viewPatient(id) {
    showNotification(`Viewing patient #${id}. Full profile coming soon!`, 'info');
}

function editPatient(id) {
    showNotification(`Editing patient #${id}. Edit form coming soon!`, 'info');
}

async function deletePatient(id) {
    if (!confirm('Are you sure you want to delete this patient?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/users/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Patient deleted successfully!', 'success');
            loadDashboardData();
        } else {
            throw new Error('Failed to delete');
        }
    } catch (error) {
        console.error('Error deleting patient:', error);
        showNotification('Failed to delete patient. Please try again.', 'error');
    }
}

// ===================================
// Utility Functions
// ===================================
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 100px; right: 20px; z-index: 9999; min-width: 300px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);';
    
    const iconMap = {
        success: 'check-circle-fill',
        error: 'exclamation-triangle-fill',
        warning: 'exclamation-circle-fill',
        info: 'info-circle-fill'
    };
    
    notification.innerHTML = `
        <i class="bi bi-${iconMap[type]} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// ===================================
// Session Monitoring
// ===================================
setInterval(() => {
    if (!checkAuth()) {
        console.warn('Session expired, redirecting to login');
        window.location.href = 'login.html';
    }
}, 300000); // Check every 5 minutes

// ===================================
// Page Visibility API
// ===================================
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && checkAuth()) {
        const user = getCurrentUser();
        if (user) {
            displayUserInfo(user);
            loadDashboardData();
        }
    }
});
