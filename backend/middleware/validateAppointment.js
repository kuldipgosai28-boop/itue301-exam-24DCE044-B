const mongoose = require('mongoose');
const slots = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const parsed = new Date(date);
  if (!mongoose.isValidObjectId(doctorId)) return res.status(400).json({ success: false, message: 'doctorId must be a valid ObjectId' });
  if (!date || Number.isNaN(parsed.getTime())) return res.status(400).json({ success: false, message: 'A valid date is required' });
  const today = new Date(); today.setHours(0,0,0,0);
  const normalized = new Date(parsed); normalized.setUTCHours(0,0,0,0);
  const todayUTC = new Date(); todayUTC.setUTCHours(0,0,0,0);
  if (normalized < todayUTC) return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past' });
  if (!slots.includes(timeSlot)) return res.status(400).json({ success: false, message: 'Invalid time slot' });
  if (!['in-person','video'].includes(visitType)) return res.status(400).json({ success: false, message: 'Invalid visit type' });
  next();
};
