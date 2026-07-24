/**
 * ClinicCare - Onboarding Component
 * Interactive tutorial for new users
 */

class Onboarding {
    constructor() {
        this.currentStep = 0;
        this.steps = [
            {
                title: "Welcome to ClinicCare! 👋",
                icon: "🏥",
                description: "Let's take a quick tour of your dashboard",
                features: [
                    {
                        icon: "📊",
                        title: "Real-time Statistics",
                        description: "View your appointment stats, doctors, and patients at a glance"
                    },
                    {
                        icon: "📅",
                        title: "Appointment Management",
                        description: "Track upcoming, completed, and pending appointments"
                    },
                    {
                        icon: "👥",
                        title: "Patient Records",
                        description: "Access complete patient information and medical history"
                    }
                ]
            },
            {
                title: "Dashboard Statistics 📊",
                icon: "📈",
                description: "Your dashboard shows 8 key metrics",
                features: [
                    {
                        icon: "🏥",
                        title: "Total Doctors",
                        description: "Number of doctors in your clinic"
                    },
                    {
                        icon: "👥",
                        title: "Total Patients",
                        description: "Number of registered patients"
                    },
                    {
                        icon: "📅",
                        title: "Appointments",
                        description: "Track total, completed, upcoming, pending, and cancelled appointments"
                    },
                    {
                        icon: "📆",
                        title: "Today's Schedule",
                        description: "View appointments scheduled for today"
                    }
                ]
            },
            {
                title: "Appointments Table 📋",
                icon: "📝",
                description: "Manage all your appointments in one place",
                features: [
                    {
                        icon: "👁️",
                        title: "View Details",
                        description: "Click the eye icon to view complete appointment information"
                    },
                    {
                        icon: "✏️",
                        title: "Edit Appointments",
                        description: "Click the pencil icon to modify appointment details"
                    },
                    {
                        icon: "🗑️",
                        title: "Delete Appointments",
                        description: "Remove appointments with confirmation"
                    },
                    {
                        icon: "🎨",
                        title: "Status Badges",
                        description: "Color-coded badges show appointment status at a glance"
                    }
                ]
            },
            {
                title: "You're All Set! 🎉",
                icon: "✅",
                description: "You're ready to use ClinicCare",
                features: [
                    {
                        icon: "🚀",
                        title: "Start Managing",
                        description: "Begin managing your appointments and patients"
                    },
                    {
                        icon: "📱",
                        title: "Responsive Design",
                        description: "Access your dashboard from any device"
                    },
                    {
                        icon: "🔒",
                        title: "Secure & Private",
                        description: "Your data is protected with enterprise-grade security"
                    }
                ]
            }
        ];
        
        this.init();
    }

    init() {
        this.createOnboardingHTML();
        this.attachEventListeners();
        this.checkFirstVisit();
    }

    checkFirstVisit() {
        const hasSeenOnboarding = localStorage.getItem('cliniccare_onboarding_complete');
        if (!hasSeenOnboarding) {
            setTimeout(() => this.show(), 1000); // Show after 1 second
        }
    }

    createOnboardingHTML() {
        const overlay = document.createElement('div');
        overlay.className = 'onboarding-overlay';
        overlay.id = 'onboardingOverlay';
        
        overlay.innerHTML = `
            <div class="onboarding-modal">
                <button class="onboarding-close" id="closeOnboarding">
                    <i class="bi bi-x-lg"></i>
                </button>
                
                <div class="onboarding-header">
                    <div class="onboarding-icon" id="onboardingIcon"></div>
                    <h2 id="onboardingTitle"></h2>
                    <p id="onboardingDescription"></p>
                </div>
                
                <div class="onboarding-content" id="onboardingContent"></div>
                
                <div class="onboarding-footer">
                    <div class="progress-dots" id="progressDots"></div>
                    <div class="onboarding-buttons">
                        <button class="btn-onboarding btn-skip" id="skipOnboarding">
                            Skip Tour
                        </button>
                        <button class="btn-onboarding btn-prev" id="prevStep" style="display: none;">
                            Previous
                        </button>
                        <button class="btn-onboarding btn-next" id="nextStep">
                            Next
                        </button>
                        <button class="btn-onboarding btn-finish" id="finishOnboarding" style="display: none;">
                            Get Started
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
    }

    attachEventListeners() {
        document.getElementById('closeOnboarding').addEventListener('click', () => this.skip());
        document.getElementById('skipOnboarding').addEventListener('click', () => this.skip());
        document.getElementById('nextStep').addEventListener('click', () => this.next());
        document.getElementById('prevStep').addEventListener('click', () => this.prev());
        document.getElementById('finishOnboarding').addEventListener('click', () => this.finish());
    }

    show() {
        document.getElementById('onboardingOverlay').classList.add('active');
        this.renderStep();
    }

    hide() {
        document.getElementById('onboardingOverlay').classList.remove('active');
    }

    skip() {
        this.hide();
        localStorage.setItem('cliniccare_onboarding_complete', 'true');
    }

    finish() {
        this.showCompletionAnimation();
        localStorage.setItem('cliniccare_onboarding_complete', 'true');
        setTimeout(() => {
            this.hide();
            this.showWelcomeNotification();
        }, 2000);
    }

    next() {
        if (this.currentStep < this.steps.length - 1) {
            this.currentStep++;
            this.renderStep();
        }
    }

    prev() {
        if (this.currentStep > 0) {
            this.currentStep--;
            this.renderStep();
        }
    }

    renderStep() {
        const step = this.steps[this.currentStep];
        
        // Update header
        document.getElementById('onboardingIcon').textContent = step.icon;
        document.getElementById('onboardingTitle').textContent = step.title;
        document.getElementById('onboardingDescription').textContent = step.description;
        
        // Update content
        const content = document.getElementById('onboardingContent');
        content.innerHTML = `
            <ul class="feature-list">
                ${step.features.map(feature => `
                    <li class="feature-item">
                        <div class="feature-icon">${feature.icon}</div>
                        <div class="feature-text">
                            <h4>${feature.title}</h4>
                            <p>${feature.description}</p>
                        </div>
                    </li>
                `).join('')}
            </ul>
        `;
        
        // Update progress dots
        const dotsContainer = document.getElementById('progressDots');
        dotsContainer.innerHTML = this.steps.map((_, index) => 
            `<div class="progress-dot ${index === this.currentStep ? 'active' : ''}"></div>`
        ).join('');
        
        // Update buttons
        const prevBtn = document.getElementById('prevStep');
        const nextBtn = document.getElementById('nextStep');
        const finishBtn = document.getElementById('finishOnboarding');
        
        prevBtn.style.display = this.currentStep > 0 ? 'block' : 'none';
        
        if (this.currentStep === this.steps.length - 1) {
            nextBtn.style.display = 'none';
            finishBtn.style.display = 'block';
        } else {
            nextBtn.style.display = 'block';
            finishBtn.style.display = 'none';
        }
    }

    showCompletionAnimation() {
        const content = document.getElementById('onboardingContent');
        content.innerHTML = `
            <div style="text-align: center; padding: 40px 0;">
                <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                    <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                    <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
                </svg>
                <h3 style="color: #1E293B; margin: 20px 0 10px;">Onboarding Complete!</h3>
                <p style="color: #64748B;">You're ready to start using ClinicCare</p>
            </div>
        `;
    }

    showWelcomeNotification() {
        if (typeof showNotification === 'function') {
            showNotification('Welcome to ClinicCare! Your dashboard is ready to use. 🎉', 'success');
        }
    }

    // Method to manually trigger onboarding
    restart() {
        this.currentStep = 0;
        this.show();
    }
}

// Initialize onboarding when DOM is ready
let onboardingInstance;

document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on dashboard page
    if (window.location.pathname.includes('dashboard.html')) {
        onboardingInstance = new Onboarding();
        
        // Add a help button to restart onboarding
        addHelpButton();
    }
});

/**
 * Add help button to restart onboarding
 */
function addHelpButton() {
    const helpBtn = document.createElement('button');
    helpBtn.className = 'floating-help-btn';
    helpBtn.innerHTML = '<i class="bi bi-question-circle-fill"></i>';
    helpBtn.title = 'Show Tutorial';
    helpBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        font-size: 28px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        z-index: 1000;
        transition: all 0.3s;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    helpBtn.addEventListener('mouseenter', () => {
        helpBtn.style.transform = 'scale(1.1)';
        helpBtn.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
    });
    
    helpBtn.addEventListener('mouseleave', () => {
        helpBtn.style.transform = 'scale(1)';
        helpBtn.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
    });
    
    helpBtn.addEventListener('click', () => {
        if (onboardingInstance) {
            onboardingInstance.restart();
        }
    });
    
    document.body.appendChild(helpBtn);
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Onboarding;
}
