# 🚀 Quick Start Guide - ClinicCare Dashboard

## **Get Your Dashboard Running in 3 Steps!**

---

## ⚡ **Step 1: Start the Server**

Open your terminal and run:

```bash
npm start
```

✅ This starts JSON Server on `http://localhost:3000`

**You should see:**
```
Resources
  http://localhost:3000/users
  http://localhost:3000/appointments
  http://localhost:3000/doctors
  http://localhost:3000/specializations
```

---

## 🔐 **Step 2: Login**

1. Open your browser
2. Navigate to: `pages/login.html`
3. Use these credentials:
   - **Email**: `idrisolutola@gmail.com`
   - **Password**: `123456`
4. Click "Sign In"

✅ You'll be automatically redirected to the dashboard!

---

## 🎯 **Step 3: Explore the Dashboard**

You should now see your complete professional dashboard with:

### **✅ What You'll See:**

1. **Sidebar** (left)
   - ClinicCare logo
   - All navigation menu items
   - Your user profile at bottom
   - Logout button

2. **Header** (top)
   - "Good Afternoon, Idris 👋"
   - Search box
   - Notification icons with badges
   - "New Appointment" button

3. **4 Stat Cards**
   - Total Patients: 4
   - Today Appointments: 5
   - Doctors: 3
   - Revenue: $700

4. **Today's Schedule** (left side)
   - 5 appointments for today (July 29, 2026)
   - With patient names, doctors, times, and statuses

5. **Today's Activities** (right side)
   - Recent activity feed with timestamps

6. **Patient Statistics Chart** (left side)
   - Line chart showing monthly trends

7. **Doctor Availability** (right side)
   - List of doctors with status indicators

8. **Recent Patients Table** (left side)
   - Last 5 patients with appointment details

9. **Quick Actions** (right side)
   - Add Patient
   - Book Appointment
   - Generate Report
   - Add Doctor

---

## 🎨 **Features to Try**

### **Interactive Elements:**
- ✅ Hover over buttons to see effects
- ✅ Check the notification badges
- ✅ View the status badges (Pending/Completed)
- ✅ See the chart visualization
- ✅ Check doctor availability statuses

### **Test Logout:**
- Click the "Logout" button at bottom of sidebar
- You'll be redirected to login page
- Session will be cleared

---

## 📊 **Today's Test Appointments**

The dashboard shows **5 appointments for today** (July 29, 2026):

| Time  | Patient       | Doctor              | Status    |
|-------|---------------|---------------------|-----------|
| 09:00 | John Doe      | Dr. Sarah Johnson   | Pending   |
| 09:30 | Jane Smith    | Dr. Michael Chen    | Completed |
| 10:30 | Idris Olutola | Dr. Emily Rodriguez | Pending   |
| 14:00 | John Doe      | Dr. Sarah Johnson   | Pending   |
| 15:30 | Jane Smith    | Dr. Emily Rodriguez | Pending   |

---

## 🔄 **If You Need to Logout**

**Option 1: Use Dashboard Logout**
- Click "Logout" button in sidebar

**Option 2: Use LOGOUT.html**
- Navigate to: `LOGOUT.html` in browser
- This will clear your session

**Option 3: Manual Session Clear**
- Open browser console (F12)
- Run: `localStorage.clear(); sessionStorage.clear();`

---

## ⚙️ **Troubleshooting**

### **Problem: "Cannot GET /appointments"**
**Solution:** Make sure JSON Server is running
```bash
npm start
```

### **Problem: "Redirected to login immediately"**
**Solution:** Your session expired or wasn't created
- Use LOGOUT.html to clear session
- Login again with correct credentials

### **Problem: "No appointments showing for today"**
**Solution:** The appointments are set for July 29, 2026
- Check the current date in the system
- Database has appointments for this date

### **Problem: "Dashboard looks broken"**
**Solution:** Make sure all CSS files are loaded
- Check browser console for errors
- Verify file paths are correct

---

## 📁 **Important Files**

| File | Purpose |
|------|---------|
| `pages/dashboard.html` | Main dashboard page |
| `assets/css/dashboard.css` | Dashboard styling |
| `assets/js/dashboard.js` | Dashboard functionality |
| `assets/js/auth.js` | Authentication system |
| `db.json` | Database with test data |

---

## 🎯 **What's Working**

✅ **Authentication System**
- Login page with validation
- Session management
- Auto-redirect to dashboard
- Secure logout

✅ **Dashboard Features**
- Professional medical theme
- Real-time data from API
- Interactive elements
- Responsive design
- Chart visualization

✅ **Data Integration**
- Loads appointments from API
- Fetches doctor information
- Gets patient data
- Calculates statistics

---

## 🚀 **You're All Set!**

Your ClinicCare Dashboard is fully functional and ready to use.

### **Next Steps:**
1. Test all features
2. Add more appointments
3. Create more doctors/patients
4. Customize the design if needed
5. Build additional pages (Patients, Doctors, etc.)

---

## 📝 **Login Credentials**

**Admin Account:**
- Email: `idrisolutola@gmail.com`
- Password: `123456`

**Test Patient Accounts:**
- Email: `john@gmail.com` / Password: `123456`
- Email: `jane@gmail.com` / Password: `password123`

**Test Doctor Account:**
- Email: `doctor@cliniccare.com` / Password: `doctor123`

---

**Enjoy your professional Hospital Management Dashboard! 🏥**
