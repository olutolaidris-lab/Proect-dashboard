// appointments.js — MODULE 7: Appointments Management
// Table view with search, filter, sort, pagination, edit, cancel and delete.

import {
  getAppointments,
  getDoctors,
  updateAppointment,
  deleteAppointment,
} from "./api.js"
import {
  formatDate,
  formatTime,
  initials,
  statusPill,
  toast,
  spinnerHTML,
  emptyStateHTML,
  errorStateHTML,
  debounce,
} from "./utils.js"

const PAGE_SIZE = 5

const state = {
  all: [],
  doctors: [],
  search: "",
  status: "all",
  sort: "date-asc",
  page: 1,
}

let editModal = null
let deleteModal = null
let pendingDeleteId = null

/* ---------- Data loading ---------- */
async function loadAppointments() {
  const body = document.getElementById("apptTableBody")
  const wrap = document.getElementById("apptTableWrap")
  const stateBox = document.getElementById("apptStateBox")

  wrap.classList.add("d-none")
  stateBox.classList.remove("d-none")
  stateBox.innerHTML = spinnerHTML("Loading appointments...")

  try {
    const [appts, doctors] = await Promise.all([getAppointments(), getDoctors()])
    state.all = appts
    state.doctors = doctors
    stateBox.classList.add("d-none")
    wrap.classList.remove("d-none")
    render()
  } catch (err) {
    console.log("[v0] loadAppointments error:", err.message)
    wrap.classList.add("d-none")
    stateBox.classList.remove("d-none")
    stateBox.innerHTML = errorStateHTML(
      "Couldn't load appointments",
      "Something went wrong while fetching data.",
      "retryAppts",
    )
    document.getElementById("retryAppts").addEventListener("click", loadAppointments)
  }
}

/* ---------- Derived list (search + filter + sort) ---------- */
function getProcessed() {
  let list = [...state.all]

  if (state.search) {
    const q = state.search.toLowerCase()
    list = list.filter(
      (a) =>
        a.patient.toLowerCase().includes(q) ||
        a.doctor.toLowerCase().includes(q) ||
        (a.reason || "").toLowerCase().includes(q),
    )
  }

  if (state.status !== "all") {
    list = list.filter((a) => a.status === state.status)
  }

  list.sort((a, b) => {
    switch (state.sort) {
      case "date-asc":
        return (a.date + a.time).localeCompare(b.date + b.time)
      case "date-desc":
        return (b.date + b.time).localeCompare(a.date + a.time)
      case "patient":
        return a.patient.localeCompare(b.patient)
      case "status":
        return a.status.localeCompare(b.status)
      default:
        return 0
    }
  })

  return list
}

/* ---------- Render ---------- */
function render() {
  const processed = getProcessed()
  const body = document.getElementById("apptTableBody")
  const stateBox = document.getElementById("apptStateBox")
  const wrap = document.getElementById("apptTableWrap")
  const totalPages = Math.max(1, Math.ceil(processed.length / PAGE_SIZE))

  if (state.page > totalPages) state.page = totalPages

  // Empty state
  if (processed.length === 0) {
    wrap.classList.add("d-none")
    stateBox.classList.remove("d-none")
    stateBox.innerHTML = emptyStateHTML(
      "No appointments found",
      state.search || state.status !== "all"
        ? "Try adjusting your search or filters."
        : "You have no appointments yet. Book your first one.",
      `<button class="btn btn-brand btn-sm" id="emptyBookBtn"><i class="bi bi-plus-lg me-1"></i>Book Appointment</button>`,
    )
    const b = document.getElementById("emptyBookBtn")
    if (b) b.addEventListener("click", () => window.navigateTo("book"))
    document.getElementById("apptCount").textContent = "0 appointments"
    document.getElementById("apptPagination").innerHTML = ""
    return
  }

  stateBox.classList.add("d-none")
  wrap.classList.remove("d-none")

  const start = (state.page - 1) * PAGE_SIZE
  const pageItems = processed.slice(start, start + PAGE_SIZE)

  body.innerHTML = pageItems
    .map(
      (a) => `
      <tr>
        <td>
          <div class="d-flex align-items-center gap-2">
            <span class="avatar-sm">${initials(a.patient)}</span>
            <div>
              <div class="fw-semibold">${a.patient}</div>
              <div class="text-muted small">${a.reason || "General"}</div>
            </div>
          </div>
        </td>
        <td>${a.doctor}</td>
        <td>${formatDate(a.date)}</td>
        <td>${formatTime(a.time)}</td>
        <td>${statusPill(a.status)}</td>
        <td class="text-end">
          <div class="dropdown">
            <button class="btn btn-sm btn-light border" data-bs-toggle="dropdown" aria-label="Actions for ${a.patient}">
              <i class="bi bi-three-dots"></i>
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow-sm">
              <li><button class="dropdown-item act-edit" data-id="${a.id}"><i class="bi bi-pencil me-2"></i>Edit</button></li>
              ${
                a.status !== "Cancelled"
                  ? `<li><button class="dropdown-item act-cancel" data-id="${a.id}"><i class="bi bi-x-circle me-2"></i>Cancel</button></li>`
                  : `<li><button class="dropdown-item act-confirm" data-id="${a.id}"><i class="bi bi-check-circle me-2"></i>Reactivate</button></li>`
              }
              <li><hr class="dropdown-divider"></li>
              <li><button class="dropdown-item text-danger act-delete" data-id="${a.id}"><i class="bi bi-trash me-2"></i>Delete</button></li>
            </ul>
          </div>
        </td>
      </tr>`,
    )
    .join("")

  document.getElementById("apptCount").textContent = `${processed.length} appointment${
    processed.length === 1 ? "" : "s"
  }`

  renderPagination(totalPages)
  wireRowActions()
}

function renderPagination(totalPages) {
  const el = document.getElementById("apptPagination")
  if (totalPages <= 1) {
    el.innerHTML = ""
    return
  }
  let html = `
    <li class="page-item ${state.page === 1 ? "disabled" : ""}">
      <button class="page-link" data-page="${state.page - 1}" aria-label="Previous">&laquo;</button>
    </li>`
  for (let i = 1; i <= totalPages; i++) {
    html += `
      <li class="page-item ${i === state.page ? "active" : ""}">
        <button class="page-link" data-page="${i}">${i}</button>
      </li>`
  }
  html += `
    <li class="page-item ${state.page === totalPages ? "disabled" : ""}">
      <button class="page-link" data-page="${state.page + 1}" aria-label="Next">&raquo;</button>
    </li>`
  el.innerHTML = html

  el.querySelectorAll(".page-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = Number(btn.dataset.page)
      if (p >= 1 && p <= totalPages) {
        state.page = p
        render()
      }
    })
  })
}

/* ---------- Row actions ---------- */
function wireRowActions() {
  document.querySelectorAll(".act-edit").forEach((b) =>
    b.addEventListener("click", () => openEdit(b.dataset.id)),
  )
  document.querySelectorAll(".act-cancel").forEach((b) =>
    b.addEventListener("click", () => setStatus(b.dataset.id, "Cancelled")),
  )
  document.querySelectorAll(".act-confirm").forEach((b) =>
    b.addEventListener("click", () => setStatus(b.dataset.id, "Confirmed")),
  )
  document.querySelectorAll(".act-delete").forEach((b) =>
    b.addEventListener("click", () => confirmDelete(b.dataset.id)),
  )
}

async function setStatus(id, status) {
  try {
    await updateAppointment(id, { status })
    const appt = state.all.find((a) => a.id === id)
    if (appt) appt.status = status
    toast(`Appointment ${status.toLowerCase()}.`, status === "Cancelled" ? "warning" : "success")
    render()
  } catch (err) {
    console.log("[v0] setStatus error:", err.message)
    toast("Could not update appointment.", "error")
  }
}

/* ---------- Edit modal ---------- */
function openEdit(id) {
  const appt = state.all.find((a) => a.id === id)
  if (!appt) return

  document.getElementById("editId").value = appt.id
  document.getElementById("editPatient").value = appt.patient
  document.getElementById("editReason").value = appt.reason || ""
  document.getElementById("editDate").value = appt.date
  document.getElementById("editTime").value = appt.time
  document.getElementById("editStatus").value = appt.status

  const docSel = document.getElementById("editDoctor")
  docSel.innerHTML = state.doctors
    .map(
      (d) =>
        `<option value="${d.id}" ${d.id === appt.doctorId ? "selected" : ""}>${d.name} — ${d.specialty}</option>`,
    )
    .join("")

  editModal.show()
}

async function saveEdit(e) {
  e.preventDefault()
  const id = document.getElementById("editId").value
  const doctorId = document.getElementById("editDoctor").value
  const doctor = state.doctors.find((d) => d.id === doctorId)

  const updates = {
    patient: document.getElementById("editPatient").value.trim(),
    reason: document.getElementById("editReason").value.trim(),
    date: document.getElementById("editDate").value,
    time: document.getElementById("editTime").value,
    status: document.getElementById("editStatus").value,
    doctorId,
    doctor: doctor ? doctor.name : "",
  }

  if (!updates.patient || !updates.date || !updates.time) {
    toast("Please fill in all required fields.", "error")
    return
  }

  const btn = document.getElementById("saveEditBtn")
  btn.disabled = true
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Saving...`

  try {
    const updated = await updateAppointment(id, updates)
    const idx = state.all.findIndex((a) => a.id === id)
    if (idx !== -1) state.all[idx] = updated
    editModal.hide()
    toast("Appointment updated successfully.", "success")
    render()
  } catch (err) {
    console.log("[v0] saveEdit error:", err.message)
    toast("Could not save changes.", "error")
  } finally {
    btn.disabled = false
    btn.innerHTML = "Save Changes"
  }
}

/* ---------- Delete ---------- */
function confirmDelete(id) {
  pendingDeleteId = id
  deleteModal.show()
}

async function doDelete() {
  if (!pendingDeleteId) return
  const btn = document.getElementById("confirmDeleteBtn")
  btn.disabled = true
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Deleting...`
  try {
    await deleteAppointment(pendingDeleteId)
    state.all = state.all.filter((a) => a.id !== pendingDeleteId)
    deleteModal.hide()
    toast("Appointment deleted.", "warning")
    render()
  } catch (err) {
    console.log("[v0] doDelete error:", err.message)
    toast("Could not delete appointment.", "error")
  } finally {
    btn.disabled = false
    btn.innerHTML = "Delete"
    pendingDeleteId = null
  }
}

/* ---------- Public init ---------- */
export function initAppointments() {
  // eslint-disable-next-line no-undef
  editModal = new bootstrap.Modal(document.getElementById("editModal"))
  // eslint-disable-next-line no-undef
  deleteModal = new bootstrap.Modal(document.getElementById("deleteModal"))

  const searchInput = document.getElementById("apptSearch")
  searchInput.addEventListener(
    "input",
    debounce((e) => {
      state.search = e.target.value.trim()
      state.page = 1
      render()
    }, 250),
  )

  document.getElementById("apptStatusFilter").addEventListener("change", (e) => {
    state.status = e.target.value
    state.page = 1
    render()
  })

  document.getElementById("apptSort").addEventListener("change", (e) => {
    state.sort = e.target.value
    render()
  })

  document.getElementById("editForm").addEventListener("submit", saveEdit)
  document.getElementById("confirmDeleteBtn").addEventListener("click", doDelete)
  document.getElementById("openBookFromAppts").addEventListener("click", () => window.navigateTo("book"))

  loadAppointments()
}

// Allow other modules to trigger a refresh (e.g. after booking).
export function refreshAppointments() {
  if (state.all.length || document.getElementById("apptTableBody")) {
    loadAppointments()
  }
}
