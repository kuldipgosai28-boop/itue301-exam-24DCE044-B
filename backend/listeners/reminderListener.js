const events = require('../utils/appointmentEvents');
events.on('appointment-booked', async info => {
  const stamp = () => new Date().toISOString();
  try {
    console.log(`[REMINDER] start ${stamp()} | ${info.appointmentNo} | ${info.doctorName} | ${info.date} ${info.timeSlot}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${stamp()} | ${info.appointmentNo}`);
  } catch (error) {
    console.error('[REMINDER] listener error:', error.message);
  }
});
