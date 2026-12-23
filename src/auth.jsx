import { useState } from 'react';
import { createDemoUser, DEMO_PASSWORD, findDemoAccount } from './demo';
import { AuthContext } from './authContext';

const DEMO_SESSION_KEY = '3x-demo-session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(DEMO_SESSION_KEY);
      if (saved) {
        const account = findDemoAccount(JSON.parse(saved).email);
        if (account) return createDemoUser(account);
      }
    } catch {
      localStorage.removeItem(DEMO_SESSION_KEY);
    }
    return null;
  });
  const [ready] = useState(true);
  const login = async (email, password) => {
    const account = findDemoAccount(email);
    if (!account) throw new Error('Choose one of the fictional demo accounts.');
    if (password !== DEMO_PASSWORD) throw new Error('Use the demo password shown on the sign-in page.');
    const demoUser = createDemoUser(account);
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({ email: account.email }));
    setUser(demoUser);
    return demoUser;
  };
  const logout = async () => {
    localStorage.removeItem(DEMO_SESSION_KEY);
    setUser(null);
  };
  const can = (p) => !!user?.permissions?.includes(p);
  return <AuthContext.Provider value={{ user, ready, login, logout, can }}>{children}</AuthContext.Provider>;
}
