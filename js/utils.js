// utils.js — reusable helper functions used across the app.

/* ---------- Formatting ---------- */
export function formatDate(iso) {
  if (!iso) return "—"
  const d = new Date(iso + "T00:00:00")
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

export function formatTime(t) {
  if (!t) return "—"
  const [h, m] = t.split(":").map(Number)
  const period = h >= 12 ? "PM" : "AM"
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, "0")} ${period}`
}

export function initials(name = "") {
  return name
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function todayISO() {
  return new Date().toISOString().split("T")[0]
}

/* ---------- Validation ---------- */
export function validateAppointmentForm({ patient, doctorId, date, time }) {
  const errors = {}
  if (!patient || patient.trim().length < 2) errors.patient = "Enter a valid patient name."
  if (!doctorId) errors.doctorId = "Please select a doctor."
  if (!date) errors.date = "Please choose a date."
  else if (date < todayISO()) errors.date = "Date cannot be in the past."
  if (!time) errors.time = "Please pick a time slot."
  return { valid: Object.keys(errors).length === 0, errors }
}

/* ---------- Toast notifications ---------- */
export function toast(message, type = "success") {
  const container = document.getElementById("toastContainer")
  if (!container) return

  const colors = {
    success: "text-bg-success",
    error: "text-bg-danger",
    info: "text-bg-primary",
    warning: "text-bg-warning",
  }

  const el = document.createElement("div")
  el.className = `toast align-items-center border-0 ${colors[type] || colors.info}`
  el.setAttribute("role", "alert")
  el.setAttribute("aria-live", "assertive")
  el.setAttribute("aria-atomic", "true")
  el.innerHTML = `
    <div class="d-flex">
      <div class="toast-body fw-semibold">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>`
  container.appendChild(el)
  // eslint-disable-next-line no-undef
  const t = new bootstrap.Toast(el, { delay: 3200 })
  t.show()
  el.addEventListener("hidden.bs.toast", () => el.remove())
}

/* ---------- UI states ---------- */
export function spinnerHTML(text = "Loading...") {
  return `
    <div class="spinner-wrap">
      <div class="spinner-border text-primary mb-2" role="status" aria-hidden="true"></div>
      <div>${text}</div>
    </div>`
}

export function emptyStateHTML(title, sub, actionHTML = "") {
  return `
    <div class="empty-state">
      <div class="icon" style="background:var(--brand-soft);color:var(--brand)">
        <i class="bi bi-calendar-x fs-4"></i>
      </div>
      <h6 class="fw-bold mb-1">${title}</h6>
      <p class="mb-3">${sub}</p>
      ${actionHTML}
    </div>`
}

export function errorStateHTML(title, sub, retryId) {
  return `
    <div class="error-state">
      <div class="icon" style="background:var(--danger-soft);color:var(--danger)">
        <i class="bi bi-exclamation-triangle fs-4"></i>
      </div>
      <h6 class="fw-bold mb-1">${title}</h6>
      <p class="mb-3">${sub}</p>
      <button class="btn btn-soft btn-sm" id="${retryId}">
        <i class="bi bi-arrow-clockwise me-1"></i>Try again
      </button>
    </div>`
}

/* ---------- Status pill ---------- */
export function statusPill(status) {
  const map = {
    Confirmed: { cls: "confirmed", icon: "check-circle-fill" },
    Pending: { cls: "pending", icon: "clock-fill" },
    Cancelled: { cls: "cancelled", icon: "x-circle-fill" },
  }
  const s = map[status] || map.Pending
  return `<span class="pill ${s.cls}"><i class="bi bi-${s.icon}"></i>${status}</span>`
}

/* ---------- Misc ---------- */
export function debounce(fn, wait = 250) {
  let t
  return (...args) => {
    clearTimeout(t)
    t = setTimeout(() => fn(...args), wait)
  }
}
