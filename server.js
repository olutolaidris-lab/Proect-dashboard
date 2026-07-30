/**
 * ClinicCare - Unified Server
 *
 * Mounts json-server REST API on /api/* so both the admin dashboard
 * and the appointments module can call the same data source.
 * Also serves all static files from the project root.
 *
 * Usage: npm start  (or: node server.js)
 * API:   http://localhost:3000/api/users
 *        http://localhost:3000/api/doctors
 *        http://localhost:3000/api/appointments
 * App:   http://localhost:3000/pages/login.html
 */

const jsonServer = require('json-server')
const path       = require('path')

const PORT  = process.env.PORT || 3000
const app   = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))

// Serve static files from the project root FIRST
app.use(jsonServer.defaults({ static: __dirname, noCors: false }))

// Mount the REST API under /api
app.use('/api', router)

// Redirect bare "/" to the login page
app.get('/', (req, res) => {
  res.redirect('/pages/login.html')
})

app.listen(PORT, () => {
  console.log('')
  console.log('  ClinicCare server started')
  console.log('  ─────────────────────────────────────────')
  console.log(`  App    →  http://localhost:${PORT}/pages/login.html`)
  console.log(`  API    →  http://localhost:${PORT}/api`)
  console.log(`  Users  →  http://localhost:${PORT}/api/users`)
  console.log('  ─────────────────────────────────────────')
  console.log('')
})
