import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function NavBar() {
  const { user, logout } = useAuth();
  return <nav className="nav"><Link className="brand" to="/">MediSlot</Link>
    <div className="navlinks">{user && <><Link to="/book">Book</Link><Link to="/my-appointments">My appointments</Link>{user.role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}<button className="link-button" onClick={logout}>Logout</button></>}</div>
  </nav>;
}
