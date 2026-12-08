require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Doctor.deleteMany({});
    await Doctor.insertMany([
      { name: 'Dr. Asha Patel', specialization: 'Cardiology', consultationFee: 700, isAvailable: true },
      { name: 'Dr. Rahul Shah', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
      { name: 'Dr. Neha Desai', specialization: 'Neurology', consultationFee: 900, isAvailable: false }
    ]);
    console.log('Seeded 3 doctors');
  } catch (e) { console.error(e); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
