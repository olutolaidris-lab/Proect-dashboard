/**
 * ClinicCare Premium Dashboard
 * Modern Healthcare Management System
 */

// ===================================
// Initialize Dashboard
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    // Require authentication
    requireAuth();
    
    // Get current user
    const user = getCurrentUser();
    
    if (user) {
        // Initialize all components
        initializeUser(user);
        initializeNavigation();
        initializeProfileDropdown();
        initializeCounters();
        initializeGreeting();
        setupEventListeners();
    } else {
        window.location.href = 'login.html';
    }
});

// ===================================
// User Initialization
// ===================================
function initializeUser(user) {
    // Sidebar profile
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    const sidebarUserName = document.getElementById('sidebarUserName');
    const sidebarUserRole = document.getElementById('sidebarUserRole');
    
    // Top nav profile
    const topNavAvatar = document.getElementById('topNavAvatar');
    const topNavUserName = document.getElementById('topNavUserName');
    
    // Profile page
    const profileAvatarLarge = document.getElementById('profileAvatarLarge');
    const profileFullName = document.getElementById('profileFullName');
    const profileEmail = document.getElementById('profileEmail');
    const profilePhone = document.getElementById('profilePhone');
    
    // Edit profile form
    const editFullName = document.getElementById('editFullName');
    const editEmail = document.getElementById('editEmail');
    const editPhone = document.getElementById('editPhone');
    
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2563EB&color=fff&bold=true&size=256`;
    
    // Update all avatar images
    if (sidebarAvatar) sidebarAvatar.src = avatarUrl;
    if (topNavAvatar) topNavAvatar.src = avatarUrl;
    if (profileAvatarLarge) profileAvatarLarge.src = avatarUrl;
    
    // Update names
    if (sidebarUserName) sidebarUserName.textContent = user.name;
    if (topNavUserName) topNavUserName.textContent = user.name;
    if (profileFullName) profileFullName.textContent = user.name;
    
    // Update role
    const role = user.role || 'patient';
    const roleText = role.charAt(0).toUpperCase() + role.slice(1);
    if (sidebarUserRole) sidebarUserRole.textContent = roleText;
    
    // Update email and phone
    if (profileEmail) profileEmail.textContent = user.email;
    if (profilePhone) profilePhone.textContent = user.phone || '+1234567893';
    
    // Populate edit form
    if (editFullName) editFullName.value = user.name;
    if (editEmail) editEmail.value = user.email;
    if (editPhone) editPhone.value = user.phone || '';
    
    // Update member since
    const profileMemberSince = document.getElementById('profileMemberSince');
    if (profileMemberSince && user.createdAt) {
        const date = new Date(user.createdAt);
        profileMemberSince.textContent = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
}

// ===================================
// Dynamic Greeting
// ===================================
function initializeGreeting() {
    const greetingElement = document.getElementById('greetingText');
    if (!greetingElement) return;
    
    const user = getCurrentUser();
    const firstName = user.name.split(' ')[0];
    
    const hour = new Date().getHours();
    let greeting = 'Good Evening';
    
    if (hour < 12) {
        greeting = 'Good Morning';
    } else if (hour < 18) {
        greeting = 'Good Afternoon';
    }
    
    greetingElement.textContent = `${greeting}, ${firstName}!`;
}


// ===================================
// Event Listeners
// ===================================
function setupEventListeners() {
    // Sidebar logout
    const sidebarLogoutBtn = document.getElementById('sidebarLogoutBtn');
    if (sidebarLogoutBtn) {
        sidebarLogoutBtn.addEventListener('click', handleLogout);
    }
    
    // Top nav logout
    const topNavLogoutBtn = document.getElementById('topNavLogoutBtn');
    if (topNavLogoutBtn) {
        topNavLogoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    }
    
    // View profile button
    const viewProfileBtn = document.getElementById('viewProfileBtn');
    if (viewProfileBtn) {
        viewProfileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showProfilePage();
        });
    }
    
    // Edit profile button
    const editProfileBtn = document.getElementById('editProfileBtn');
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showEditProfilePage();
        });
    }
    
    // Btn edit profile (from profile page)
    const btnEditProfile = document.getElementById('btnEditProfile');
    if (btnEditProfile) {
        btnEditProfile.addEventListener('click', showEditProfilePage);
    }
    
    // Back buttons
    const backToDashboard = document.getElementById('backToDashboard');
    if (backToDashboard) {
        backToDashboard.addEventListener('click', showDashboardPage);
    }
    
    const backToProfile = document.getElementById('backToProfile');
    if (backToProfile) {
        backToProfile.addEventListener('click', showProfilePage);
    }
    
    // Cancel edit
    const cancelEdit = document.getElementById('cancelEdit');
    if (cancelEdit) {
        cancelEdit.addEventListener('click', showProfilePage);
    }
    
    // Edit profile form
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
        editProfileForm.addEventListener('submit', handleProfileUpdate);
    }
    
    // Sidebar profile card click
    const sidebarProfile = document.getElementById('sidebarProfile');
    if (sidebarProfile) {
        sidebarProfile.addEventListener('click', showProfilePage);
    }
}

// ===================================
// Logout Handler
// ===================================
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        logoutUser();
    }
}

// ===================================
// Profile Dropdown
// ===================================
function initializeProfileDropdown() {
    const profileTrigger = document.getElementById('profileTrigger');
    const profileDropdown = document.getElementById('profileDropdown');
    
    if (!profileTrigger || !profileDropdown) return;
    
    profileTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle('show');
    });
    
    document.addEventListener('click', (e) => {
        if (!profileTrigger.contains(e.target) && !profileDropdown.contains(e.target)) {
            profileDropdown.classList.remove('show');
        }
    });
}

// ===================================
// Page Navigation
// ===================================
function showDashboardPage() {
    document.querySelector('.dashboard-container').style.display = 'block';
    document.getElementById('profilePage').style.display = 'none';
    document.getElementById('editProfilePage').style.display = 'none';
}

function showProfilePage() {
    document.querySelector('.dashboard-container').style.display = 'none';
    document.getElementById('profilePage').style.display = 'block';
    document.getElementById('editProfilePage').style.display = 'none';
    
    // Close dropdown
    const dropdown = document.getElementById('profileDropdown');
    if (dropdown) dropdown.classList.remove('show');
}

function showEditProfilePage() {
    document.querySelector('.dashboard-container').style.display = 'none';
    document.getElementById('profilePage').style.display = 'none';
    document.getElementById('editProfilePage').style.display = 'block';
    
    // Close dropdown
    const dropdown = document.getElementById('profileDropdown');
    if (dropdown) dropdown.classList.remove('show');
}


// ===================================
// Profile Update Handler
// ===================================
async function handleProfileUpdate(e) {
    e.preventDefault();
    
    const user = getCurrentUser();
    if (!user) return;
    
    const fullName = document.getElementById('editFullName').value.trim();
    const phone = document.getElementById('editPhone').value.trim();
    
    // Validate
    if (!fullName || fullName.length < 3) {
        alert('Please enter a valid name (at least 3 characters)');
        return;
    }
    
    if (!phone || phone.length < 10) {
        alert('Please enter a valid phone number');
        return;
    }
    
    try {
        // Update user in database via JSON Server
        const response = await fetch(`http://localhost:3000/users/${user.id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: fullName,
                phone: phone
            })
        });
        
        if (response.ok) {
            const updatedUser = await response.json();
            
            // Update localStorage
            updateCurrentUser({
                name: updatedUser.name,
                phone: updatedUser.phone
            });
            
            // Reinitialize UI
            initializeUser(getCurrentUser());
            
            // Show success message
            alert('Profile updated successfully!');
            
            // Go back to profile page
            showProfilePage();
        } else {
            throw new Error('Failed to update profile');
        }
    } catch (error) {
        console.error('Update error:', error);
        alert('Failed to update profile. Please try again.');
    }
}

// ===================================
// Animated Counters
// ===================================
function initializeCounters() {
    const counters = document.querySelectorAll('.stat-value');
    
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };
        
        updateCounter();
    });
}

// ===================================
// Navigation Menu
// ===================================
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const page = this.getAttribute('data-page');
            
            if (page) {
                e.preventDefault();
                
                // Remove active class from all links
                navLinks.forEach(l => l.classList.remove('active'));
                
                // Add active class to clicked link
                this.classList.add('active');
                
                // Handle page navigation (can be extended)
                console.log('Navigate to:', page);
            }
        });
    });
}

// ===================================
// Dark Mode Toggle (UI Only)
// ===================================
const darkModeToggle = document.getElementById('darkModeToggle');
if (darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
        const icon = darkModeToggle.querySelector('i');
        if (icon.classList.contains('bi-moon-fill')) {
            icon.classList.remove('bi-moon-fill');
            icon.classList.add('bi-sun-fill');
        } else {
            icon.classList.remove('bi-sun-fill');
            icon.classList.add('bi-moon-fill');
        }
    });
}

// ===================================
// Session Monitoring
// ===================================
setInterval(() => {
    if (!checkAuth()) {
        alert('Your session has expired. Please login again.');
        window.location.href = 'login.html';
    }
}, 60000); // Check every minute
