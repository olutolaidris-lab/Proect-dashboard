# 🚀 ClinicCare Authentication Module - Installation Guide

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Modern Web Browser** (Chrome, Firefox, Edge, or Safari)
- **Code Editor** (VS Code recommended)

---

## 🔧 Step-by-Step Installation

### Step 1: Verify Node.js Installation

Open Command Prompt and check if Node.js is installed:

```bash
node --version
npm --version
```

You should see version numbers like:
```
v18.17.0
9.8.1
```

If not installed, download from [https://nodejs.org/](https://nodejs.org/)

---

### Step 2: Navigate to Project Directory

```bash
cd "c:\Users\PC\Documents\cinic appointment pro"
```

Or if you're in a different location:
```bash
cd path\to\your\project
```

---

### Step 3: Install Dependencies

Install JSON Server (the mock backend):

```bash
npm install
```

Wait for installation to complete. You should see:
```
added 1 package, and audited 2 packages in 3s
found 0 vulnerabilities
```

---

### Step 4: Start JSON Server

Start the backend server:

```bash
npm start
```

You should see:
```
JSON Server is running
Resources:
http://localhost:3000/users

Home:
http://localhost:3000
```

**Keep this terminal window open!** The server must run while using the app.

---

### Step 5: Open the Application

#### Option A: Direct File Access
1. Navigate to the `pages` folder
2. Right-click on `login.html`
3. Choose "Open with" → Your browser

#### Option B: Using VS Code Live Server (Recommended)
1. Open project folder in VS Code
2. Install "Live Server" extension (if not installed)
3. Right-click `pages/login.html`
4. Select "Open with Live Server"

#### Option C: Using Browser
1. Open your browser
2. Press `Ctrl + O` (File → Open)
3. Navigate to: `c:\Users\PC\Documents\cinic appointment pro\pages\login.html`
4. Click Open

---

## 🎯 Testing the Installation

### Test 1: Visual Check
✅ You should see:
- Blue gradient background
- White login card in center
- Hospital icon (animated)
- "ClinicCare" logo text
- "Welcome Back" heading
- Email and password fields
- Login button

### Test 2: Server Connection
1. Open browser console (F12)
2. Go to Network tab
3. Try logging in with: `john@gmail.com` / `123456`
4. Check for request to `http://localhost:3000/users`
5. Should return status 200

### Test 3: Successful Login
1. Email: `john@gmail.com`
2. Password: `123456`
3. Click Login
4. Should redirect to `dashboard.html`

### Test 4: Check localStorage
1. Press F12 (Developer Tools)
2. Go to "Application" tab (Chrome) or "Storage" tab (Firefox)
3. Click "Local Storage" → `file://` or your domain
4. Should see:
   - `cliniccare_user`
   - `cliniccare_auth_token`
   - `cliniccare_auth_timestamp`

---

## 🔑 Test Accounts

| Email | Password | Name | Role |
|-------|----------|------|------|
| john@gmail.com | 123456 | John Doe | Patient |
| jane@gmail.com | password123 | Jane Smith | Patient |
| doctor@cliniccare.com | doctor123 | Dr. Michael Brown | Doctor |

---

## 🐛 Troubleshooting

### Problem: "npm is not recognized"

**Solution:**
1. Node.js is not installed or not in PATH
2. Download and install from [https://nodejs.org/](https://nodejs.org/)
3. Restart Command Prompt after installation
4. Try `node --version` again

---

### Problem: "Cannot find module 'json-server'"

**Solution:**
```bash
npm install json-server --save-dev
```

Or install globally:
```bash
npm install -g json-server
```

Then start manually:
```bash
json-server --watch db.json --port 3000
```

---

### Problem: "Port 3000 is already in use"

**Solution Option 1:** Kill the process using port 3000
```bash
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

**Solution Option 2:** Use a different port
```bash
json-server --watch db.json --port 3001
```

Then update in `login.js`:
```javascript
const API_URL = 'http://localhost:3001';
```

---

### Problem: "Login fails - Network error"

**Checklist:**
1. ✅ Is JSON Server running? Check terminal
2. ✅ Can you access http://localhost:3000/users in browser?
3. ✅ Check browser console (F12) for errors
4. ✅ Verify credentials match db.json

**Solution:**
1. Restart JSON Server:
   - Press `Ctrl+C` in server terminal
   - Run `npm start` again

2. Check db.json file exists and has correct format

3. Try accessing http://localhost:3000/users directly in browser

---

### Problem: "Page looks broken - No styles"

**Possible Causes:**
1. ❌ No internet connection (Bootstrap CDN)
2. ❌ CSS file path incorrect
3. ❌ Browser cache issue

**Solutions:**
1. Check internet connection
2. Verify file paths in login.html:
   ```html
   <link rel="stylesheet" href="../assets/css/login.css">
   ```
3. Hard refresh: `Ctrl + Shift + R` (Chrome) or `Ctrl + F5` (Firefox)
4. Clear browser cache

---

### Problem: "Redirect to dashboard.html shows 404"

**This is expected!** Dashboard.html is not part of this module.

**Temporary Solution:**
Create a placeholder dashboard:

```html
<!-- pages/dashboard.html -->
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - ClinicCare</title>
    <script src="../assets/js/auth.js"></script>
</head>
<body>
    <h1>Dashboard (Coming Soon)</h1>
    <p>Welcome, <span id="userName"></span>!</p>
    <button onclick="logoutUser()">Logout</button>
    
    <script>
        requireAuth(); // Protect this page
        const user = getCurrentUser();
        document.getElementById('userName').textContent = user.name;
    </script>
</body>
</html>
```

---

### Problem: "Cannot read property 'value' of null"

**Cause:** JavaScript files loaded before HTML elements exist

**Solution:** Already handled in the code with:
```javascript
document.addEventListener('DOMContentLoaded', () => {
    // Code runs after DOM is ready
});
```

If error persists, verify script tags are at the end of `<body>`:
```html
<script src="../assets/js/auth.js"></script>
<script src="../assets/js/login.js"></script>
</body>
```

---

### Problem: "CORS Error"

**Cause:** Usually when opening file:// directly

**Solution:**
Use Live Server or http-server:

```bash
npm install -g http-server
cd "c:\Users\PC\Documents\cinic appointment pro"
http-server -p 8080
```

Then open: http://localhost:8080/pages/login.html

---

## 🔍 Verification Checklist

After installation, verify everything works:

- [ ] Node.js and npm installed
- [ ] JSON Server runs without errors
- [ ] http://localhost:3000/users shows user data
- [ ] Login page loads with proper styling
- [ ] Can toggle password visibility
- [ ] Email validation works (try invalid email)
- [ ] Login with john@gmail.com/123456 succeeds
- [ ] localStorage contains user data after login
- [ ] Browser console shows no errors
- [ ] Page is responsive (try resizing window)

---

## 📱 Testing on Different Devices

### Desktop
- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Edge (latest)
- ✅ Safari (Mac only)

### Mobile Testing
1. **Using Chrome DevTools:**
   - Press F12
   - Click device toolbar icon (Ctrl+Shift+M)
   - Select device (iPhone, iPad, etc.)
   - Test responsive layout

2. **On Real Device:**
   - Get your computer's IP: `ipconfig` (look for IPv4)
   - On phone, visit: `http://YOUR_IP:8080/pages/login.html`
   - Requires Live Server or http-server

---

## 🎓 Next Steps

After successful installation:

1. **Read Documentation:**
   - README.md - Complete guide
   - PROJECT_SUMMARY.md - Feature overview
   - TESTING_CHECKLIST.md - Test your changes

2. **Customize (Optional):**
   - Change colors in login.css (CSS variables)
   - Add your logo image
   - Modify welcome text

3. **Integrate with Team:**
   - Share auth.js with Person 3 (Dashboard)
   - Coordinate with Person 2 (Registration)
   - Review integration guide in README.md

4. **Test Thoroughly:**
   - Use TESTING_CHECKLIST.md
   - Test all browsers
   - Test all screen sizes
   - Test error scenarios

---

## 📞 Getting Help

### Documentation Files
- `README.md` - Full documentation
- `SETUP_GUIDE.txt` - Quick reference
- `PROJECT_SUMMARY.md` - Overview
- `TESTING_CHECKLIST.md` - Testing guide

### Check Console
Always check browser console (F12) for errors:
- Red errors indicate problems
- Yellow warnings are usually okay
- Blue info messages are helpful

### Common Commands
```bash
# Check Node version
node --version

# Check npm version
npm --version

# Install dependencies
npm install

# Start JSON Server
npm start

# Stop server (in terminal)
Ctrl + C

# Clear npm cache (if issues)
npm cache clean --force

# Reinstall everything
rmdir /s node_modules
del package-lock.json
npm install
```

---

## ✅ Installation Complete!

You should now have:
- ✅ JSON Server running on port 3000
- ✅ Login page accessible and styled
- ✅ Authentication working correctly
- ✅ Test accounts ready to use
- ✅ Documentation available

**Ready to integrate with your team! 🎉**

---

## 🚀 Quick Start Commands

```bash
# Start everything (run in project folder)
npm start

# In a new terminal, or use Live Server in VS Code
# to open pages/login.html

# Test with:
Email: john@gmail.com
Password: 123456
```

---

*Need more help? Check README.md or SETUP_GUIDE.txt*
