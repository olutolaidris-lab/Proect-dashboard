// dashboard.js — stat cards for the Appointments Management overview.

import { getAppointments, getDoctors } from "./api.js"
import { todayISO } from "./utils.js"

export async function loadStats() {
  try {
    const [appts, doctors] = await Promise.all([getAppointments(), getDoctors()])
    const today = todayISO()

    const todays = appts.filter((a) => a.date === today && a.status !== "Cancelled").length
    const confirmed = appts.filter((a) => a.status === "Confirmed").length
    const pending = appts.filter((a) => a.status === "Pending").length
    const total = appts.length

    setStat("statToday", todays)
    setStat("statDoctors", doctors.length)
    setStat("statTotal", total)
    setStat("statConfirmed", confirmed)
    setStat("statPending", pending)
  } catch (err) {
    console.log("[v0] loadStats error:", err.message)
  }
}

function setStat(id, value) {
  const el = document.getElementById(id)
  if (el) el.textContent = value
}
