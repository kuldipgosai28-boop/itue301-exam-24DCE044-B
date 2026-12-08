import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
const slots = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];
export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: '', date: '', timeSlot: '09:00', visitType: 'in-person' });
  const [message, setMessage] = useState('');
  const { token } = useAuth();
  useEffect(() => { api.get('/doctors').then(r => setDoctors(r.data.doctors)).catch(() => setMessage('Unable to load doctors.')); }, []);
  const selected = doctors.find(d => d._id === form.doctorId);
  const payableFee = selected ? (form.visitType === 'video' ? Math.round(selected.consultationFee * 0.8) : selected.consultationFee) : 0;
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setMessage('');
    try {
      const { data } = await api.post('/appointments', form, { headers: { Authorization: `Bearer ${token}` } });
      setMessage(`Appointment booked successfully. Appointment No: ${data.appointment.appointmentNo}`);
    } catch (err) { setMessage(err.response?.data?.message || 'Booking failed'); }
  }
  return <main className="page"><h1>Book an appointment</h1><section className="panel">
    <form onSubmit={submit}>
      <label>Doctor<select name="doctorId" value={form.doctorId} onChange={update} required><option value="">Select doctor</option>{doctors.map(d => <option key={d._id} value={d._id} disabled={!d.isAvailable}>{d.name} — {d.specialization} {d.isAvailable ? '' : '(Unavailable)'} · ₹{d.consultationFee}</option>)}</select></label>
      <label>Date<input type="date" name="date" min={new Date().toISOString().slice(0,10)} value={form.date} onChange={update} required /></label>
      <label>Time slot<select name="timeSlot" value={form.timeSlot} onChange={update}>{slots.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Visit type<select name="visitType" value={form.visitType} onChange={update}><option value="in-person">In-person</option><option value="video">Video</option></select></label>
      <h3 className="fee">Payable fee: ₹{payableFee}</h3><button className="primary" disabled={!selected || !selected.isAvailable}>Book appointment</button>
    </form>{message && <p className="message">{message}</p>}
  </section></main>;
}
