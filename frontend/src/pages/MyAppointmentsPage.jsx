import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const { token, logout } = useAuth(); const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    api.get('/appointments/my', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (active) setAppointments(r.data.appointments); })
      .catch(err => {
        if (err.response?.status === 401) { logout(); navigate('/'); }
        else if (active) setError('Unable to load your appointments. Please try again.');
      }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, logout, navigate]);
  const filtered = useMemo(() => appointments.filter(a =>
    (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
  ), [appointments, status, type]);
  async function cancel(appointmentNo) {
    const item = appointments.find(a => a.appointmentNo === appointmentNo);
    if (!item) return;
    try {
      const { data } = await api.patch(`/appointments/${item._id}/cancel`);
      setAppointments(old => old.map(a => a._id === item._id ? data.appointment : a));
    } catch (err) { setError(err.response?.data?.message || 'Cancellation failed'); }
  }
  if (loading) return <main className="page"><p>Loading your appointments…</p></main>;
  return <main className="page"><h1>My appointments</h1><div className="filters">
    <label>Status<select value={status} onChange={e => setStatus(e.target.value)}>{['All','booked','checked-in','in-consultation','completed','cancelled'].map(x => <option key={x}>{x}</option>)}</select></label>
    <label>Visit type<select value={type} onChange={e => setType(e.target.value)}>{['All','in-person','video'].map(x => <option key={x}>{x}</option>)}</select></label>
  </div>
  {error && <p className="message">{error}</p>}
  <div className="cards">{filtered.map(a => <AppointmentCard key={a._id} appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name || 'Doctor'} date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee} onCancel={cancel} />)}</div>
  {!filtered.length && <p>No appointments match these filters.</p>}
  </main>;
}
