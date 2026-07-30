// app.js — entry point. Wires navigation between the two modules and
// coordinates cross-module refreshes.

import { initAppointments, refreshAppointments } from "./appointments.js"
import { initBook } from "./book.js"
import { loadStats } from "./dashboard.js"

const VIEWS = {
  appointments: {
    view: "view-appointments",
    nav: "nav-appointments",
    title: "Appointments Management",
    crumb: "Appointments",
  },
  book: {
    view: "view-book",
    nav: "nav-book",
    title: "Book Appointment",
    crumb: "Book Appointment",
  },
}

function navigateTo(key) {
  const target = VIEWS[key]
  if (!target) return

  Object.values(VIEWS).forEach((v) => {
    document.getElementById(v.view).classList.remove("active")
    document.getElementById(v.nav).classList.remove("active")
  })

  document.getElementById(target.view).classList.add("active")
  document.getElementById(target.nav).classList.add("active")
  document.getElementById("crumbCurrent").textContent = target.crumb

  // Close mobile sidebar after navigating.
  closeSidebar()
  window.scrollTo({ top: 0, behavior: "smooth" })

  if (key === "appointments") {
    loadStats()
    refreshAppointments()
  }
}

// Expose globally so modules can request navigation.
window.navigateTo = navigateTo

/* ---------- Sidebar (mobile) ---------- */
function openSidebar() {
  document.getElementById("sidebar").classList.add("open")
  document.getElementById("backdrop").classList.add("show")
}
function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open")
  document.getElementById("backdrop").classList.remove("show")
}

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  // Nav links
  document.getElementById("nav-appointments").addEventListener("click", () => navigateTo("appointments"))
  document.getElementById("nav-book").addEventListener("click", () => navigateTo("book"))

  // Mobile sidebar toggles
  document.getElementById("menuToggle").addEventListener("click", openSidebar)
  document.getElementById("backdrop").addEventListener("click", closeSidebar)

  // Initialise both modules
  initAppointments()
  initBook(() => {
    // After a successful booking, refresh stats + list.
    loadStats()
    refreshAppointments()
  })
  loadStats()
})
