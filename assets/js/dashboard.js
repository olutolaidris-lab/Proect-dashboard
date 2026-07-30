/**
 * ClinicCare - Dashboard JavaScript
 */

const API_URL = 'http://localhost:3000';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    const user = getCurrentUser();
    
    if (user) {
        displayUserInfo(user);
        loadDashboardData();
        initChart();
    } else {
        window.location.href = 'login.html';
    }
    
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        if (confirm('Logout?')) logoutUser();
    });
});

// Display User Info
function displayUserInfo(user) {
    const firstName = user.name ? user.name.split(' ')[0] : 'User';
    const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
    
    document.getElementById('userFirstName').textContent = firstName;
    document.getElementById('userName').textContent = firstName;
    document.getElementById('userAvatar').textContent = initials;
}

// Load Dashboard Data
async function loadDashboardData() {
    try {
        const [appointments, doctors, users] = await Promise.all([
            fetch(`${API_URL}/appointments`).then(r => r.json()),
            fetch(`${API_URL}/doctors`).then(r => r.json()),
            fetch(`${API_URL}/users?role=patient`).then(r => r.json())
        ]);
        
        updateStats(appointments, doctors, users);
        loadScheduleTable(appointments, doctors, users);
        loadPatientsTable(appointments, doctors, users);
        loadDoctorsList(doctors);
        
    } catch (error) {
        console.error('Error:', error);
    }
}

// Update Stats
function updateStats(appointments, doctors, users) {
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter(a => a.date === today).length;
    
    document.getElementById('totalPatients').textContent = users.length;
    document.getElementById('todayAppointments').textContent = todayAppts;
    document.getElementById('totalDoctors').textContent = doctors.length;
    document.getElementById('revenue').textContent = `$${appointments.length * 100}`;
}

// Load Schedule Table
function loadScheduleTable(appointments, doctors, users) {
    const tbody = document.getElementById('scheduleTableBody');
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter(a => a.date === today).slice(0, 5);
    
    if (todayAppts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="loading">No appointments today</td></tr>';
        return;
    }
    
    tbody.innerHTML = todayAppts.map(apt => {
        const doctor = doctors.find(d => d.id === apt.doctorId);
        const patient = users.find(u => u.id === apt.userId);
        
        return `
            <tr>
                <td>${apt.time}</td>
                <td>${patient?.name || 'Unknown'}</td>
                <td>${doctor?.name || 'Unknown'}</td>
                <td><span class="status-badge ${apt.status}">${apt.status}</span></td>
                <td><button class="btn-link">View</button></td>
            </tr>
        `;
    }).join('');
}

// Load Patients Table
function loadPatientsTable(appointments, doctors, users) {
    const tbody = document.getElementById('patientsTableBody');
    
    tbody.innerHTML = users.slice(0, 5).map(patient => {
        const patientAppts = appointments.filter(a => a.userId === patient.id);
        const latestAppt = patientAppts[patientAppts.length - 1];
        const doctor = latestAppt ? doctors.find(d => d.id === latestAppt.doctorId) : null;
        
        return `
            <tr>
                <td>${patient.name}</td>
                <td>${doctor?.name || 'Not assigned'}</td>
                <td>${latestAppt ? new Date(latestAppt.date).toLocaleDateString() : 'N/A'}</td>
                <td><span class="status-badge ${latestAppt?.status || 'pending'}">${latestAppt?.status || 'pending'}</span></td>
                <td><button class="btn-link">View</button></td>
            </tr>
        `;
    }).join('');
}

// Load Doctors List
function loadDoctorsList(doctors) {
    const container = document.getElementById('doctorsList');
    const statuses = ['available', 'busy', 'away'];
    
    container.innerHTML = doctors.slice(0, 5).map((doc, i) => `
        <div class="doctor-item">
            <span>🟢 ${doc.name}</span>
            <div class="doctor-status ${statuses[i % 3]}"></div>
        </div>
    `).join('');
}

// Initialize Chart
function initChart() {
    const ctx = document.getElementById('patientsChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Patients',
                data: [120, 150, 180, 200, 250, 300],
                borderColor: '#4F46E5',
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });
}

// Session check
setInterval(() => {
    if (!checkAuth()) window.location.href = 'login.html';
}, 300000);
