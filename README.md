# ClinicCare - Authentication Module

## 📋 Project Overview

This is the **Authentication Module (Login)** for the ClinicCare Appointment Booking System. Built with HTML5, CSS3, Bootstrap 5, and vanilla JavaScript (ES6), this module provides secure user authentication with a modern medical-themed design.

## 👤 Developer

**Person 1** - Authentication Module (Login)

## 🎨 Design Theme

- **Primary Color:** #2563EB
- **Secondary Color:** #3B82F6
- **Background:** #F8FAFC
- **Cards:** White (#FFFFFF)
- **Border Radius:** 10px-15px
- **Font:** Poppins
- **Framework:** Bootstrap 5
- **Icons:** Bootstrap Icons
- **Responsive:** Desktop, Tablet & Mobile

## 📁 Folder Structure

```
clinic-booking/
│
├── pages/
│   └── login.html          # Login page
│
├── assets/
│   ├── css/
│   │   └── login.css       # Login page styles
│   │
│   ├── js/
│   │   ├── login.js        # Login functionality
│   │   └── auth.js         # Authentication module
│   │
│   └── images/
│       └── logo.png        # ClinicCare logo (optional)
│
├── db.json                 # JSON Server database
├── package.json            # NPM configuration
└── README.md              # This file
```

## ✨ Features

### 1. Login Page (login.html)
- ✅ Professional medical-themed UI
- ✅ ClinicCare logo with animated icon
- ✅ Welcome heading and description
- ✅ Email input with validation
- ✅ Password input with show/hide toggle
- ✅ Remember Me checkbox
- ✅ Forgot Password link (UI only)
- ✅ Loading state on login button
- ✅ Link to Register page
- ✅ Fully responsive design

### 2. Styling (login.css)
- ✅ Modern medical color scheme
- ✅ Centered login card with shadows
- ✅ Gradient background
- ✅ Rounded inputs with hover effects
- ✅ Smooth animations
- ✅ Mobile-first responsive design
- ✅ Custom form validation styles

### 3. JavaScript (login.js)
- ✅ Form validation (email format, empty fields)
- ✅ Real-time error messages
- ✅ Password visibility toggle
- ✅ User authentication via JSON Server
- ✅ Loading state management
- ✅ Remember Me functionality
- ✅ localStorage integration
- ✅ Automatic redirect after login
- ✅ Error handling

### 4. Authentication (auth.js)
- ✅ `loginUser()` - Save user session
- ✅ `logoutUser()` - Clear session and redirect
- ✅ `checkAuth()` - Verify authentication status
- ✅ `getCurrentUser()` - Get logged-in user data
- ✅ `requireAuth()` - Protect pages (redirect if not logged in)
- ✅ `preventAuthAccess()` - Prevent access to login if already logged in
- ✅ Session timeout (24 hours)
- ✅ Session refresh on activity
- ✅ Automatic session monitoring

## 🚀 Setup Instructions

### Prerequisites

- Node.js installed (v14 or higher)
- npm (Node Package Manager)
- Modern web browser

### Installation Steps

1. **Navigate to project directory:**
   ```bash
   cd "c:\Users\PC\Documents\cinic appointment pro"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start JSON Server:**
   ```bash
   npm start
   ```
   
   The server will run at `http://localhost:3000`

4. **Open the application:**
   - Open `pages/login.html` in your browser
   - Or use Live Server extension in VS Code

### Test Credentials

Use these credentials to test the login:

| Email | Password | Role |
|-------|----------|------|
| john@gmail.com | 123456 | Patient |
| jane@gmail.com | password123 | Patient |
| doctor@cliniccare.com | doctor123 | Doctor |

## 🔧 API Endpoints

### Users Endpoint
```
GET http://localhost:3000/users
GET http://localhost:3000/users?email=john@gmail.com
```

## 📝 Code Standards

### HTML
- ✅ Semantic HTML5 elements
- ✅ Proper accessibility attributes (aria-label)
- ✅ Bootstrap 5 components
- ✅ No inline styles or scripts

### CSS
- ✅ CSS custom properties (variables)
- ✅ Mobile-first responsive design
- ✅ BEM-like naming convention
- ✅ Smooth transitions and animations
- ✅ Bootstrap utility classes

### JavaScript
- ✅ ES6+ syntax (const, let, arrow functions)
- ✅ async/await (no .then())
- ✅ Comprehensive error handling
- ✅ Well-commented code
- ✅ Modular functions
- ✅ No inline JavaScript

## 🔐 Security Features

1. **Input Validation**
   - Email format validation
   - Password length checking
   - Empty field prevention

2. **Session Management**
   - Secure localStorage usage
   - Session timeout (24 hours)
   - Auth token validation
   - Automatic session refresh

3. **Protected Routes**
   - Redirect to login if not authenticated
   - Prevent access to login if already logged in

## 📱 Responsive Breakpoints

- **Desktop:** 1200px and above
- **Tablet:** 768px - 1199px
- **Mobile:** Below 768px

## 🎯 Usage Examples

### Protect a Page (e.g., dashboard.html)
```javascript
// Add at the beginning of your script
document.addEventListener('DOMContentLoaded', () => {
    requireAuth(); // Redirects to login if not authenticated
});
```

### Get Current User
```javascript
const user = getCurrentUser();
if (user) {
    console.log(`Welcome, ${user.name}!`);
}
```

### Logout
```javascript
// Call this function when user clicks logout button
logoutUser(); // Clears session and redirects to login
```

## 🔄 Integration with Team

### For Person 2 (Registration Module)
- Use `auth.js` functions: `loginUser()`, `checkAuth()`
- Follow the same CSS design variables
- Use same Bootstrap components and classes

### For Person 3 (Dashboard Module)
- Call `requireAuth()` on page load
- Use `getCurrentUser()` to display user info
- Call `logoutUser()` for logout button
- Session is automatically monitored

## 🐛 Troubleshooting

### JSON Server not starting
```bash
# Install json-server globally
npm install -g json-server

# Start manually
json-server --watch db.json --port 3000
```

### CORS Issues
JSON Server automatically handles CORS. If issues persist, ensure you're accessing via `http://` not `file://`.

### Login fails
1. Ensure JSON Server is running (`http://localhost:3000`)
2. Check browser console for errors
3. Verify credentials match `db.json`
4. Clear browser localStorage if needed

## 📦 Deliverables

✅ **login.html** - Professional login page
✅ **login.css** - Medical-themed styling
✅ **login.js** - Form validation & authentication
✅ **auth.js** - Reusable authentication module
✅ **db.json** - Sample database
✅ **package.json** - Project configuration
✅ **README.md** - Complete documentation

## 🎓 Best Practices Implemented

1. **Separation of Concerns** - HTML, CSS, JS in separate files
2. **DRY Principle** - Reusable functions in auth.js
3. **Error Handling** - Try-catch blocks and user feedback
4. **Accessibility** - Semantic HTML and ARIA attributes
5. **Performance** - Minimal external dependencies
6. **Responsive Design** - Mobile-first approach
7. **Code Comments** - Clear documentation
8. **Modern JavaScript** - ES6+ features

## 🚦 Status

✅ **Ready for Integration** - All features implemented and tested

## 📞 Support

For questions or issues related to the Authentication Module, contact Person 1.

---

**Built with ❤️ by ClinicCare Team**
