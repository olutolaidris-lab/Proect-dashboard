// api.js — standalone data access layer (NO server required).
//
// Modules 7 (Appointments Management) and 8 (Book Appointment) run entirely in
// the browser. Seed data is embedded directly below, so there is NO dependency
// on json-server or fetch("db.json"). You can open index.html directly.
//
// Data is persisted to localStorage so bookings/edits survive a page refresh.
// All functions are async to mirror a real Fetch API workflow and to satisfy
// the async/await requirement of the brief. When the JSON Server backend is
// added later, only the internals of these functions need to change — the
// exported signatures stay the same.

const STORE_KEY = "clinic_booking_db_v1"

// ------------------ Embedded seed data (mirrors db.json) ------------------
const SEED_DATA = {
  doctors: [
    { id: "d1", name: "Dr. A. Mensah", specialty: "General Physician", location: "Main Clinic", rating: 4.9, reviews: 120, fee: 50 },
    { id: "d2", name: "Dr. B. Adamu", specialty: "Pediatrics", location: "Kids Wing", rating: 4.8, reviews: 98, fee: 60 },
    { id: "d3", name: "Dr. E. Okonkwo", specialty: "Cardiology", location: "Heart Center", rating: 4.7, reviews: 76, fee: 90 },
    { id: "d4", name: "Dr. Blessing Okoro", specialty: "Dermatology", location: "Skin Clinic", rating: 4.6, reviews: 54, fee: 70 },
    { id: "d5", name: "Dr. Amaka Nwosu", specialty: "Gynecology", location: "Women's Health", rating: 4.8, reviews: 88, fee: 80 },
  ],
  specialties: [
    { id: "s1", name: "General Physician" },
    { id: "s2", name: "Pediatrics" },
    { id: "s3", name: "Cardiology" },
    { id: "s4", name: "Dermatology" },
    { id: "s5", name: "Gynecology" },
    { id: "s6", name: "Dentistry" },
  ],
  appointments: [
    { id: "a1", patient: "John Doe", doctorId: "d1", doctor: "Dr. A. Mensah", date: "2026-07-24", time: "10:30", reason: "General Consultation", status: "Confirmed" },
    { id: "a2", patient: "Mary Okafor", doctorId: "d2", doctor: "Dr. B. Adamu", date: "2026-07-24", time: "11:15", reason: "Pediatrics Checkup", status: "Confirmed" },
    { id: "a3", patient: "Peter James", doctorId: "d3", doctor: "Dr. E. Okonkwo", date: "2026-07-25", time: "14:00", reason: "Follow-up Visit", status: "Pending" },
    { id: "a4", patient: "Chioma Ibe", doctorId: "d1", doctor: "Dr. A. Mensah", date: "2026-07-26", time: "09:30", reason: "General Consultation", status: "Cancelled" },
    { id: "a5", patient: "Samuel Eze", doctorId: "d5", doctor: "Dr. Amaka Nwosu", date: "2026-07-27", time: "13:00", reason: "Routine Screening", status: "Confirmed" },
    { id: "a6", patient: "Grace Bello", doctorId: "d4", doctor: "Dr. Blessing Okoro", date: "2026-07-28", time: "15:45", reason: "Skin Consultation", status: "Pending" },
  ],
}

// Small helper to simulate network latency so loading spinners are visible.
const delay = (ms = 350) => new Promise((res) => setTimeout(res, ms))

// Deep clone so we never hand out references into the seed constant.
function clone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

// Seed localStorage from the embedded data on first load — no fetch, no server.
function seedIfEmpty() {
  const existing = localStorage.getItem(STORE_KEY)
  if (existing) return JSON.parse(existing)

  const data = clone(SEED_DATA)
  localStorage.setItem(STORE_KEY, JSON.stringify(data))
  return data
}

function readStore() {
  const raw = localStorage.getItem(STORE_KEY)
  return raw ? JSON.parse(raw) : clone(SEED_DATA)
}

function writeStore(db) {
  localStorage.setItem(STORE_KEY, JSON.stringify(db))
}

function uid(prefix = "a") {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000)
}

// Reset the store back to seed data (handy for demos / grading).
export async function resetData() {
  localStorage.removeItem(STORE_KEY)
  seedIfEmpty()
  await delay(150)
  return true
}

/* ------------------ Doctors ------------------ */
export async function getDoctors() {
  seedIfEmpty()
  await delay(250)
  return readStore().doctors
}

/* ------------------ Specialties ------------------ */
export async function getSpecialties() {
  seedIfEmpty()
  await delay(150)
  return readStore().specialties
}

/* ------------------ Appointments (CRUD) ------------------ */
export async function getAppointments() {
  seedIfEmpty()
  await delay(400)
  return readStore().appointments
}

export async function getAppointment(id) {
  seedIfEmpty()
  await delay(150)
  return readStore().appointments.find((a) => a.id === id) || null
}

export async function createAppointment(payload) {
  seedIfEmpty()
  await delay(400)
  const db = readStore()
  const appt = { id: uid("a"), status: "Confirmed", ...payload }
  db.appointments.push(appt)
  writeStore(db)
  return appt
}

export async function updateAppointment(id, updates) {
  seedIfEmpty()
  await delay(400)
  const db = readStore()
  const idx = db.appointments.findIndex((a) => a.id === id)
  if (idx === -1) throw new Error("Appointment not found")
  db.appointments[idx] = { ...db.appointments[idx], ...updates }
  writeStore(db)
  return db.appointments[idx]
}

export async function deleteAppointment(id) {
  seedIfEmpty()
  await delay(350)
  const db = readStore()
  db.appointments = db.appointments.filter((a) => a.id !== id)
  writeStore(db)
  return true
}
