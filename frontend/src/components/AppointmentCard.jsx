const badgeColors = {
  booked: '#2563eb', 'checked-in': '#0f766e', 'in-consultation': '#ea580c',
  completed: '#15803d', cancelled: '#6b7280'
};
export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const formatted = date ? new Date(date).toLocaleDateString('en-GB', { timeZone: 'UTC' }) : '';
  return <article className="appointment-card">
    <div className="card-top"><strong>{appointmentNo}</strong><span className="badge" style={{ backgroundColor: badgeColors[status] || '#555' }}>{status}</span></div>
    <h3>{doctorName}</h3><p>{formatted} · {timeSlot}</p>
    <p>{visitType === 'video' && <span className="video-tag">VIDEO</span>} {visitType} visit · ₹{fee}</p>
    {status === 'booked' && <button className="danger" onClick={() => onCancel?.(appointmentNo)}>Cancel</button>}
  </article>;
}
