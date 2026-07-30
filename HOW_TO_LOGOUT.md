# How to Logout & Access Login Page 🔓

## The Issue
The login page redirects to dashboard because you're **already logged in**. Your session is still active from a previous login.

---

## ✅ Solution Options

### Option 1: Use LOGOUT.html (EASIEST)
1. Open `LOGOUT.html` in your browser
2. Click **"Clear Session & Logout"** button
3. You'll be automatically redirected to login page

**File Location**: `c:\Users\PC\Documents\cinic appointment pro\LOGOUT.html`

---

### Option 2: Use Browser Console
1. Open login page (it will redirect to dashboard)
2. Press **F12** to open Developer Tools
3. Go to **Console** tab
4. Type: `localStorage.clear()`
5. Press **Enter**
6. Refresh the page (F5)

---

### Option 3: Use CLEAR_SESSION.html
1. Open `CLEAR_SESSION.html` in your browser
2. Click the clear button
3. Go back to login page

**File Location**: `c:\Users\PC\Documents\cinic appointment pro\CLEAR_SESSION.html`

---

### Option 4: Clear Browser Data
1. Open your browser settings
2. Go to **Privacy & Security**
3. Click **Clear browsing data**
4. Select **Cookies and other site data**
5. Clear data for the time range

---

## 🔄 How It Works

### Login Flow:
```
Login Page → Check Session → Already logged in? → Redirect to Dashboard
                            ↓
                       Not logged in? → Show Login Form
```

### Authentication Check:
The system checks for these in localStorage:
- `cliniccare_user` - User data
- `cliniccare_auth_token` - Auth token
- `cliniccare_auth_timestamp` - Login time

If **any** of these exist, you're considered logged in.

---

## 🧪 Testing Login Page Design

### To Test the New Design:
1. **Logout first** using any method above
2. Open `pages/login.html`
3. You should now see:
   - Left: Onboarding section with features
   - Right: Login form

### Test Credentials:
- **Email**: `idrisolutola@gmail.com`
- **Password**: `123456`

---

## 📋 Session Information

### Current Session Settings:
- **Timeout**: 7 days (very long for development)
- **Auto-refresh**: Every 5 minutes on user activity
- **Storage**: localStorage (persists across browser sessions)

### Check If You're Logged In:
Open browser console (F12) and type:
```javascript
localStorage.getItem('cliniccare_user')
```

**Result**:
- `null` = Not logged in
- `{"id":4,"name":"..."}` = Logged in

---

## 🎯 Quick Access Links

### For Development:
Create browser bookmarks for:
1. **Login Page**: `file:///c:/Users/PC/Documents/cinic appointment pro/pages/login.html`
2. **Logout Utility**: `file:///c:/Users/PC/Documents/cinic appointment pro/LOGOUT.html`
3. **Dashboard**: `file:///c:/Users/PC/Documents/cinic appointment pro/pages/dashboard.html`

---

## 🔧 Developer Tips

### Disable Auto-Redirect (Temporary):
If you want to see the login page without logging out, comment out this line in `assets/js/login.js`:
```javascript
// Comment this out temporarily
// if (checkAuth()) {
//     window.location.href = 'dashboard.html';
//     return;
// }
```

**Note**: Remember to uncomment it when done testing!

---

## 📝 Files Related to Authentication

| File | Purpose |
|------|---------|
| `assets/js/auth.js` | Core authentication logic |
| `assets/js/login.js` | Login page functionality |
| `assets/js/register.js` | Registration functionality |
| `LOGOUT.html` | Quick logout utility (NEW) |
| `CLEAR_SESSION.html` | Session cleaner |

---

## ✅ Summary

**Quick Fix**: Open `LOGOUT.html` → Click "Clear Session & Logout" → Done!

After logout, you can freely test the new login page design with the two-section layout (onboarding + form).

---

**Created**: July 24, 2026  
**Status**: ✅ Working  
**Priority**: High (For Testing)
