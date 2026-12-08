const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');
exports.listDoctors = async (req, res, next) => {
  try {
    const key = 'doctors:all';
    const cached = cache.get(key);
    if (cached) { res.set('X-Cache', 'HIT'); return res.json({ success: true, doctors: cached }); }
    const doctors = await Doctor.find().sort({ name: 1 });
    cache.set(key, doctors);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, doctors });
  } catch (err) { next(err); }
};
exports.updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    cache.del('doctors:all');
    res.json({ success: true, doctor });
  } catch (err) { next(err); }
};
