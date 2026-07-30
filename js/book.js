// book.js — MODULE 8: Book / Confirm Appointment
// Doctor + date + time-slot picker, reason, live validation, summary, confirm.

import { getDoctors, getAppointments, createAppointment } from "./api.js"
import {
  formatDate,
  formatTime,
  validateAppointmentForm,
  todayISO,
  toast,
  spinnerHTML,
} from "./utils.js"

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:45",
]

const state = {
  doctors: [],
  existing: [],
  selected: { patient: "", doctorId: "", date: "", time: "", reason: "" },
}

let onBookedCallback = null

/* ---------- Load ---------- */
async function loadDoctors() {
  const sel = document.getElementById("bookDoctor")
  sel.innerHTML = `<option value="">Loading doctors...</option>`
  try {
    const [doctors, existing] = await Promise.all([getDoctors(), getAppointments()])
    state.doctors = doctors
    state.existing = existing
    sel.innerHTML =
      `<option value="">Select a doctor</option>` +
      doctors
        .map((d) => `<option value="${d.id}">${d.name} — ${d.specialty}</option>`)
        .join("")
  } catch (err) {
    console.log("[v0] loadDoctors error:", err.message)
    sel.innerHTML = `<option value="">Failed to load</option>`
    toast("Could not load doctors.", "error")
  }
}

/* ---------- Time slots ---------- */
function renderSlots() {
  const grid = document.getElementById("slotGrid")
  const { doctorId, date } = state.selected

  if (!doctorId || !date) {
    grid.innerHTML = `<div class="text-muted small col-12">Select a doctor and date to see available times.</div>`
    return
  }

  // A slot is taken if an active (non-cancelled) appointment exists for that doctor/date/time.
  const taken = new Set(
    state.existing
      .filter((a) => a.doctorId === doctorId && a.date === date && a.status !== "Cancelled")
      .map((a) => a.time),
  )

  grid.innerHTML = TIME_SLOTS.map((t) => {
    const isTaken = taken.has(t)
    const isSel = state.selected.time === t
    return `<div class="col-4 col-md-3">
      <div class="slot ${isTaken ? "disabled" : ""} ${isSel ? "selected" : ""}"
           data-time="${t}" ${isTaken ? "" : 'role="button" tabindex="0"'}>
        ${formatTime(t)}
      </div>
    </div>`
  }).join("")

  grid.querySelectorAll(".slot:not(.disabled)").forEach((el) => {
    const pick = () => {
      state.selected.time = el.dataset.time
      renderSlots()
      updateSummary()
      clearError("time")
    }
    el.addEventListener("click", pick)
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        pick()
      }
    })
  })
}

/* ---------- Summary ---------- */
function updateSummary() {
  const { patient, doctorId, date, time, reason } = state.selected
  const doctor = state.doctors.find((d) => d.id === doctorId)
  const box = document.getElementById("bookSummary")
  const confirmBtn = document.getElementById("confirmBookBtn")

  const ready = patient && doctorId && date && time

  box.innerHTML = `
    <h6 class="fw-bold mb-3"><i class="bi bi-clipboard2-pulse me-2 text-primary"></i>Appointment Summary</h6>
    <div class="mb-2"><span class="text-muted small d-block">Patient</span><span class="fw-semibold">${patient || "—"}</span></div>
    <div class="mb-2"><span class="text-muted small d-block">Doctor</span><span class="fw-semibold">${doctor ? doctor.name : "—"}</span></div>
    <div class="mb-2"><span class="text-muted small d-block">Specialty</span><span class="fw-semibold">${doctor ? doctor.specialty : "—"}</span></div>
    <div class="mb-2"><span class="text-muted small d-block">Date</span><span class="fw-semibold">${date ? formatDate(date) : "—"}</span></div>
    <div class="mb-2"><span class="text-muted small d-block">Time</span><span class="fw-semibold">${time ? formatTime(time) : "—"}</span></div>
    <div class="mb-3"><span class="text-muted small d-block">Reason</span><span class="fw-semibold">${reason || "General Consultation"}</span></div>
    <div class="d-flex align-items-center gap-2 ${ready ? "text-success" : "text-muted"}">
      <i class="bi bi-${ready ? "check-circle-fill" : "hourglass-split"}"></i>
      <span class="small fw-semibold">${ready ? "Ready to book" : "Fill in the details to continue"}</span>
    </div>`

  confirmBtn.disabled = !ready
}

/* ---------- Errors ---------- */
function showError(field, msg) {
  const el = document.getElementById(`err-${field}`)
  if (el) el.textContent = msg
  const input = document.getElementById(
    { patient: "bookPatient", doctorId: "bookDoctor", date: "bookDate", time: "slotGrid" }[field],
  )
  if (input && field !== "time") input.classList.add("is-invalid")
}

function clearError(field) {
  const el = document.getElementById(`err-${field}`)
  if (el) el.textContent = ""
  const input = document.getElementById(
    { patient: "bookPatient", doctorId: "bookDoctor", date: "bookDate" }[field],
  )
  if (input) input.classList.remove("is-invalid")
}

function clearAllErrors() {
  ;["patient", "doctorId", "date", "time"].forEach(clearError)
}

/* ---------- Submit ---------- */
async function submit(e) {
  e.preventDefault()
  clearAllErrors()

  const { valid, errors } = validateAppointmentForm(state.selected)
  if (!valid) {
    Object.entries(errors).forEach(([f, m]) => showError(f, m))
    toast("Please correct the highlighted fields.", "error")
    return
  }

  const doctor = state.doctors.find((d) => d.id === state.selected.doctorId)
  const payload = {
    patient: state.selected.patient.trim(),
    doctorId: state.selected.doctorId,
    doctor: doctor.name,
    date: state.selected.date,
    time: state.selected.time,
    reason: state.selected.reason.trim() || "General Consultation",
    status: "Confirmed",
  }

  const btn = document.getElementById("confirmBookBtn")
  btn.disabled = true
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Booking...`

  try {
    const created = await createAppointment(payload)
    state.existing.push(created)
    toast("Appointment confirmed successfully!", "success")
    resetForm()
    if (typeof onBookedCallback === "function") onBookedCallback()
    // Move the user to the management view to see their new booking.
    setTimeout(() => window.navigateTo("appointments"), 600)
  } catch (err) {
    console.log("[v0] submit booking error:", err.message)
    toast("Booking failed. Please try again.", "error")
  } finally {
    btn.disabled = false
    btn.innerHTML = `<i class="bi bi-check2-circle me-1"></i>Confirm Appointment`
  }
}

function resetForm() {
  state.selected = { patient: "", doctorId: "", date: "", time: "", reason: "" }
  document.getElementById("bookForm").reset()
  clearAllErrors()
  renderSlots()
  updateSummary()
}

/* ---------- Init ---------- */
export function initBook(onBooked) {
  onBookedCallback = onBooked

  const dateInput = document.getElementById("bookDate")
  dateInput.min = todayISO()

  document.getElementById("bookPatient").addEventListener("input", (e) => {
    state.selected.patient = e.target.value
    updateSummary()
    if (e.target.value.trim().length >= 2) clearError("patient")
  })

  document.getElementById("bookDoctor").addEventListener("change", (e) => {
    state.selected.doctorId = e.target.value
    state.selected.time = ""
    renderSlots()
    updateSummary()
    clearError("doctorId")
  })

  dateInput.addEventListener("change", (e) => {
    state.selected.date = e.target.value
    state.selected.time = ""
    renderSlots()
    updateSummary()
    clearError("date")
  })

  document.getElementById("bookReason").addEventListener("input", (e) => {
    state.selected.reason = e.target.value
    updateSummary()
  })

  document.getElementById("bookForm").addEventListener("submit", submit)
  document.getElementById("resetBookBtn").addEventListener("click", resetForm)

  loadDoctors().then(() => {
    renderSlots()
    updateSummary()
  })
}
