import { createContext, useContext, useState, useCallback } from 'react';
import { authApi } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pc_user'));
    } catch {
      return null;
    }
  });

  const saveSession = (res) => {
    localStorage.setItem('pc_token', res.token);
    localStorage.setItem('pc_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const login = useCallback(async (email, password) => saveSession(await authApi.login({ email, password })), []);
  const register = useCallback(async (body) => saveSession(await authApi.register(body)), []);

  const logout = useCallback(() => {
    localStorage.removeItem('pc_token');
    localStorage.removeItem('pc_user');
    setUser(null);
  }, []);

  const updateUser = (u) => {
    localStorage.setItem('pc_user', JSON.stringify(u));
    setUser(u);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
