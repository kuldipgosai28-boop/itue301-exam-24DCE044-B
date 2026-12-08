import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const { login } = useAuth(); const navigate = useNavigate();
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError('');
    try {
      if (mode === 'register') {
        await api.post('/auth/register', form);
        setMode('login'); setError('Registration successful. Please log in.'); return;
      }
      const { data } = await api.post('/auth/login', { email: form.email, password: form.password });
      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/book');
    } catch (err) { setError(err.response?.data?.message || 'Unable to connect to server'); }
  }
  return <main className="auth-wrap"><section className="panel">
    <p className="eyebrow">WELCOME TO MEDISLOT</p><h1>{mode === 'login' ? 'Sign in' : 'Create patient account'}</h1>
    <form onSubmit={submit}>
      {mode === 'register' && <><label>Name<input name="name" value={form.name} onChange={change} required /></label><label>Phone<input name="phone" value={form.phone} onChange={change} pattern="[0-9]{10}" required /></label></>}
      <label>Email<input name="email" type="email" value={form.email} onChange={change} required /></label>
      <label>Password<input name="password" type="password" value={form.password} onChange={change} required /></label>
      <button className="primary">{mode === 'login' ? 'Login' : 'Register'}</button>
    </form>
    {error && <p className="message">{error}</p>}
    <button className="text-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'New patient? Create account' : 'Already registered? Login'}</button>
  </section></main>;
}
