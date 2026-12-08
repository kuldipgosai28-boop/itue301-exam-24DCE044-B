require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
require('./listeners/reminderListener');

const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.get('/api/health', (req, res) => res.json({ success: true, message: 'MediSlot API is running' }));
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/doctors', require('./routes/doctorRoutes'));
app.use('/api/v1/appointments', require('./routes/appointmentRoutes'));

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(err.errors).map(e => e.message) });
  }
  if (err.code === 11000) return res.status(409).json({ success: false, message: 'A record with this value already exists' });
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid identifier' });
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`MediSlot API listening on ${PORT}`)))
  .catch(err => { console.error('Database connection failed:', err.message); process.exit(1); });
