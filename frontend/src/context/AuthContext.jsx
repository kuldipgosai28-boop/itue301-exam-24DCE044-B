import { createContext, useContext, useMemo, useState } from 'react';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('medislot-user')) || null; } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('medislot-token'));
  const role = user?.role || null;
  const login = (userData, jwt) => {
    setUser(userData); setToken(jwt);
    localStorage.setItem('medislot-user', JSON.stringify(userData));
    localStorage.setItem('medislot-token', jwt);
  };
  const logout = () => {
    setUser(null); setToken(null);
    localStorage.removeItem('medislot-user'); localStorage.removeItem('medislot-token');
  };
  const value = useMemo(() => ({ user, token, role, login, logout }), [user, token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
