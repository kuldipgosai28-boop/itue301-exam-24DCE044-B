const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const events = require('../utils/appointmentEvents');

const normalizeDate = value => {
  const date = new Date(value);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};
const makeNumber = () => `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available' });
    const day = normalizeDate(date);
    const clash = await Appointment.findOne({ doctorId, date: day, timeSlot, status: { $ne: 'cancelled' } });
    if (clash) return res.status(409).json({ success: false, message: 'This doctor already has an appointment in that slot' });
    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointment = await Appointment.create({
      appointmentNo: makeNumber(), patientId: req.user.id, doctorId, date: day, timeSlot, visitType, fee
    });
    // Fire-and-forget: do not await the reminder.
    events.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo, doctorName: doctor.name,
      date: day.toISOString().slice(0,10), timeSlot
    });
    res.status(201).json({ success: true, appointment });
  } catch (err) { next(err); }
};
exports.myAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization').sort({ date: -1 });
    res.json({ success: true, appointments });
  } catch (err) { next(err); }
};
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.patientId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not the appointment owner' });
    if (appointment.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    res.json({ success: true, appointment });
  } catch (err) { next(err); }
};
exports.updateStatus = async (req, res, next) => {
  try {
    const order = ['booked','checked-in','in-consultation','completed'];
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    const current = order.indexOf(appointment.status);
    const target = order.indexOf(req.body.status);
    if (current < 0 || target !== current + 1) return res.status(400).json({ success: false, message: 'Status must move forward exactly one step' });
    appointment.status = req.body.status;
    await appointment.save();
    res.json({ success: true, appointment });
  } catch (err) { next(err); }
};
