import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Bitcoin } from '../components/Icon.jsx';
import { Spinner } from '../components/Common.jsx';

export default function Splash() {
  const nav = useNavigate();
  const { user } = useAuth();
  useEffect(() => {
    const t = setTimeout(() => nav(user ? '/home' : '/login', { replace: true }), 2500);
    return () => clearTimeout(t);
  }, [nav, user]);
  return (
    <div className="splash">
      <div className="splash-logo"><Bitcoin size={52} color="#1890ff" /></div>
      <h1>CRYPTO TRACKER</h1>
      <p>Professional Trading Platform</p>
      <div style={{ marginTop: 60 }}><Spinner size={40} white /></div>
    </div>
  );
}
