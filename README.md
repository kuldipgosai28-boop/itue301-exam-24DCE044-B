# MediSlot Clinic Appointment Booking System
**ITUE301 – Advanced Web Development Frameworks | Set B**  
**Student:** Kuldeepgiri Gosai | **Roll No.:** 24DCE044 | **Batch:** B  
**Repository:** `itue301-exam-24DCE044-B`

MediSlot is a clinic appointment booking application built with React (Vite), Express.js and MongoDB/Mongoose. Patients can register, log in, browse doctors, book appointments and view/cancel bookings. A role-protected Doctor Panel is loaded on demand.

## Technology stack
- Frontend: React, Vite, React Router, Axios, Context API
- Backend: Node.js, Express.js, Mongoose
- Authentication: bcrypt password hashing and JWT
- Performance/background work: node-cache and Node.js EventEmitter

## Structure
- `frontend/src/components/`: AppointmentCard, NavBar, ProtectedRoute
- `frontend/src/context/`: AuthContext
- `frontend/src/pages/`: LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel
- `backend/controllers/`: authentication, doctor and appointment logic
- `backend/middleware/`: authGuard, authorize, requestLogger, validateAppointment
- `backend/models/`: User, Doctor, Appointment
- `backend/routes/`: authRoutes, doctorRoutes, appointmentRoutes
- `backend/listeners/`: reminderListener
- `backend/utils/`: cache and appointment event emitter

## Requirements
Node.js 18+ and MongoDB Community Server or MongoDB Atlas.

## Setup

### Backend
```bash
cd backend
npm install
# Copy .env.example to .env, then set your values
npm run seed
npm start
```
Backend: `http://localhost:5000`

Example local `backend/.env` (do not commit this file):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot_exam
JWT_SECRET=replace_with_a_long_random_secret
```

### Frontend
In another terminal:
```bash
cd frontend
npm install
# Copy .env.example to .env
npm run dev
```
Frontend: `http://localhost:5173`

Production build and preview:
```bash
npm run build
npm run preview
```
Vite preview normally uses `http://localhost:4173`.

Run `npm run seed` after configuring the intended database. Register a patient from the Login page. The seed script inserts the sample doctors. The test account was temporarily assigned the `doctor` role in MongoDB to verify the protected Doctor Panel; restore it to `patient` if it is intended to remain a patient account.

## REST API
Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register patient |
| POST | `/auth/login` | Public | Authenticate and issue JWT |
| GET | `/doctors` | Public | List doctors |
| PATCH | `/doctors/:id` | Doctor | Update doctor information/availability |
| POST | `/appointments` | Patient | Book appointment |
| GET | `/appointments/my` | Patient | List own appointments |
| PATCH | `/appointments/:id/cancel` | Authenticated owner | Cancel eligible appointment |
| PATCH | `/appointments/:id/status` | Doctor | Advance appointment status |

Protected routes use `authGuard`; role-restricted routes additionally use `authorize(role)`. A global request logger records method, path, status and response time.

## Frontend implementation
The frontend has separate Login, Book Appointment and My Appointments pages, global authentication state through Context, protected routing, and a reusable AppointmentCard. Appointment data is fetched from the API and pages handle loading/error states. `DoctorPanel` is loaded with `React.lazy()` and `Suspense`.

## Task 2 – lazy-loading and bundle evidence
Production build captured on 08-Dec-2026 using `npm run build`:

| Asset | Raw size | Gzip size |
|---|---:|---:|
| Main JS (`index-Huaji8CD.js`) | 233.77 kB | 78.76 kB |
| Lazy Doctor Panel (`DoctorPanel-DEqAh2pL.js`) | 0.33 kB | 0.22 kB |

Build completed in 532 ms. Production preview Network evidence showed the main JS asset and a separate DoctorPanel chunk when `/doctor` was opened. This confirms code splitting. **A pre-lazy-loading build measurement was not captured**, so do not invent a before/after comparison.

## Richardson Maturity Model
The API is primarily **Level 2**: resource-oriented URLs, HTTP methods and meaningful status codes are used. Hypermedia controls (HATEOAS) are not implemented, so the API does not reach Level 3.

## Task 5 – cache evidence
The doctors endpoint was observed returning `200 OK` with `X-Cache: HIT`. The required three MISS and three HIT response-time samples and averages were not captured in the available evidence. Measure these in Thunder Client/Postman before submission.

| Request | Sample 1 (ms) | Sample 2 (ms) | Sample 3 (ms) | Average (ms) |
|---|---:|---:|---:|---:|
| MISS | To measure | To measure | To measure | To calculate |
| HIT | To measure | To measure | To measure | To calculate |

After measurement, interpret the observed difference; a HIT should generally avoid a database read, but report actual results.

## Event-driven reminder
After saving an appointment, the booking flow emits an `appointment-booked` event. A separate listener simulates a two-second reminder asynchronously. Available terminal evidence showed the POST request log before `[REMINDER] done`, and a duplicate slot attempt returned `409`. The emitter currently resides at `backend/utils/appointmentEvents.js`, while the paper specifies `backend/events/appointmentEvents.js`; move it and update imports if strict path compliance is required.

## Scaling analysis (three instances)
`node-cache` is process-local, so instances can hold inconsistent entries; use shared Redis. An in-process EventEmitter only reaches listeners on the emitting instance; use a shared broker/queue such as RabbitMQ or Redis Streams. Two instances can both pass a read-before-write slot check concurrently; enforce booking atomically in the database with an appropriate unique constraint/transaction and handle duplicate conflicts. Stateless API instances should keep shared coordination and durable state outside individual processes.

## Final submission checklist
- [ ] Set local `MONGO_URI`, `JWT_SECRET`, and `PORT`.
- [ ] Never commit real `.env` files or tokens; commit `.env.example` only.
- [ ] Run frontend/backend from a clean install.
- [ ] Complete real cache timings and missing evidence.
- [ ] Verify/move EventEmitter to the required `backend/events/appointmentEvents.js` path if needed.
- [ ] Push to public repo `itue301-exam-24DCE044-B`.
- [ ] Record final commit SHA.
- [ ] Submit GitHub URL, SHA and `24DCE044_SetB_Report.pdf` through the faculty Google Form.
