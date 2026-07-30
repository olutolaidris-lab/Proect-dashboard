/**
 * ClinicCare - Admin Dashboard Logic
 * Used by pages/dashboard.html
 * Fetches data from the unified /api/* endpoints.
 */

const API_BASE = 'http://localhost:3000/api';

// ---- Boot ----
document.addEventListener('DOMContentLoaded', () => {
    // Guard: redirect to login if not authenticated
    requireAuth();

    const user = getCurrentUser();
    if (!user) { window.location.href = 'login.html'; return; }

    displayUserInfo(user);
    loadDashboardData();
    initChart();

    // Logout
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) logoutUser();
    });

    // Mobile sidebar toggle
    const sidebar       = document.getElementById('adminSidebar');
    const overlay       = document.getElementById('sidebarOverlay');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    mobileMenuBtn?.addEventListener('click', () => {
        sidebar.classList.add('open');
        overlay.style.display = 'block';
    });
    overlay?.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.style.display = 'none';
    });
});

// ---- User display ----
function displayUserInfo(user) {
    const firstName = user.name ? user.name.split(' ')[0] : 'User';
    const initials  = user.name
        ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
        : 'U';
    document.getElementById('userFirstName').textContent = firstName;
    document.getElementById('userName').textContent      = firstName;
    document.getElementById('userAvatar').textContent    = initials;
}

// ---- Data loading ----
async function loadDashboardData() {
    try {
        const [appointments, doctors, users] = await Promise.all([
            fetch(`${API_BASE}/appointments`).then(r => r.json()),
            fetch(`${API_BASE}/doctors`).then(r => r.json()),
            fetch(`${API_BASE}/users?role=patient`).then(r => r.json())
        ]);

        updateStats(appointments, doctors, users);
        loadScheduleTable(appointments, doctors, users);
        loadPatientsTable(appointments, doctors, users);
        loadDoctorsList(doctors);
    } catch (err) {
        console.error('Dashboard data error:', err);
        showDataError();
    }
}

function updateStats(appointments, doctors, users) {
    const today    = new Date().toISOString().split('T')[0];
    const todayApt = appointments.filter(a => a.date === today).length;

    document.getElementById('totalPatients').textContent    = users.length;
    document.getElementById('todayAppointments').textContent= todayApt;
    document.getElementById('totalDoctors').textContent     = doctors.length;

    // Revenue = sum of doctor fees for confirmed appointments
    const revenue = appointments
        .filter(a => a.status === 'Confirmed')
        .reduce((sum, apt) => {
            const doc = doctors.find(d => d.id === apt.doctorId);
            return sum + (doc ? doc.fee : 100);
        }, 0);
    document.getElementById('revenue').textContent = `$${revenue.toLocaleString()}`;
}

function loadScheduleTable(appointments, doctors, users) {
    const tbody   = document.getElementById('scheduleTableBody');
    const today   = new Date().toISOString().split('T')[0];
    const todays  = appointments.filter(a => a.date === today).slice(0, 5);

    if (todays.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="loading">No appointments today</td></tr>';
        return;
    }
    tbody.innerHTML = todays.map(apt => {
        const doctor  = doctors.find(d => d.id === apt.doctorId);
        const patient = users.find(u => String(u.id) === String(apt.userId));
        const statusClass = (apt.status || 'Pending').toLowerCase();
        return `
            <tr>
                <td>${apt.time || '—'}</td>
                <td>${patient ? patient.name : (apt.patient || 'Unknown')}</td>
                <td>${doctor ? doctor.name : (apt.doctor || 'Unknown')}</td>
                <td><span class="status-badge ${apt.status}">${apt.status}</span></td>
                <td><a href="../index.html" class="btn-link">View</a></td>
            </tr>`;
    }).join('');
}

function loadPatientsTable(appointments, doctors, users) {
    const tbody = document.getElementById('patientsTableBody');
    tbody.innerHTML = users.slice(0, 5).map(patient => {
        const patientApts = appointments.filter(a => String(a.userId) === String(patient.id));
        const latest      = patientApts[patientApts.length - 1];
        const doctor      = latest ? doctors.find(d => d.id === latest.doctorId) : null;
        return `
            <tr>
                <td>${patient.name}</td>
                <td>${doctor ? doctor.name : 'Not assigned'}</td>
                <td>${latest ? new Date(latest.date).toLocaleDateString() : 'N/A'}</td>
                <td><span class="status-badge ${latest?.status || 'Pending'}">${latest?.status || 'Pending'}</span></td>
                <td><a href="../index.html" class="btn-link">View</a></td>
            </tr>`;
    }).join('');
}

function loadDoctorsList(doctors) {
    const container = document.getElementById('doctorsList');
    const statuses  = ['available', 'busy', 'away'];
    container.innerHTML = doctors.slice(0, 5).map((doc, i) => `
        <div class="doctor-item">
            <span>${doc.name}</span>
            <div class="doctor-status ${statuses[i % 3]}" title="${statuses[i % 3]}"></div>
        </div>`).join('');
}

function showDataError() {
    ['scheduleTableBody', 'patientsTableBody', 'doctorsList'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = '<tr><td colspan="5" class="loading" style="color:#EF4444">Failed to load data. Is the server running?</td></tr>';
    });
}

// ---- Chart ----
function initChart() {
    const ctx = document.getElementById('patientsChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
            datasets: [{
                label: 'Patients',
                data: [120, 150, 180, 200, 230, 270, 310],
                borderColor: '#4F46E5',
                backgroundColor: 'rgba(79,70,229,.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: false, grid: { color: 'rgba(0,0,0,.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

// Periodic session check
setInterval(() => { if (!checkAuth()) window.location.href = 'login.html'; }, 300000);
