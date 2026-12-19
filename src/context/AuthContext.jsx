// Local (browser) authentication with the same rules/messages as the Flutter app's Firebase flow.
import { createContext, useContext, useState } from 'react';
import { sha } from '../lib/utils.js';

const Ctx = createContext(null);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read('ct_session', null));

  const persist = (u) => { setUser(u); localStorage.setItem('ct_session', JSON.stringify(u)); };

  async function register({ firstName, secondName, email, password }) {
    const users = read('ct_users', {});
    const key = email.trim().toLowerCase();
    if (users[key]) throw new Error('An account already exists for that email.');
    users[key] = { firstName, secondName, email: key, hash: await sha(password), created: new Date().toISOString() };
    localStorage.setItem('ct_users', JSON.stringify(users));
    const { hash, ...pub } = users[key];
    persist(pub);
  }
  async function login(email, password) {
    const users = read('ct_users', {});
    const u = users[email.trim().toLowerCase()];
    if (!u) throw new Error('No user found for that email.');
    if (u.hash !== (await sha(password))) throw new Error('Wrong password provided.');
    const { hash, ...pub } = u;
    persist(pub);
  }
  function logout() { setUser(null); localStorage.removeItem('ct_session'); }
  function emailExists(email) { return !!read('ct_users', {})[email.trim().toLowerCase()]; }
  async function changePassword(oldPw, newPw) {
    const users = read('ct_users', {});
    const u = users[user.email];
    if (!u || u.hash !== (await sha(oldPw))) throw new Error('Current password is incorrect.');
    u.hash = await sha(newPw);
    localStorage.setItem('ct_users', JSON.stringify(users));
  }
  return <Ctx.Provider value={{ user, register, login, logout, emailExists, changePassword }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
