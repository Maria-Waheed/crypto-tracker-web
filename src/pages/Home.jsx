import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon, { Bitcoin } from '../components/Icon.jsx';
import Markets from './Markets.jsx';
import Favorites from './Favorites.jsx';
import News from './News.jsx';
import { Modal } from '../components/Common.jsx';

const TABS = [['Markets', 'up'], ['Favorites', 'heart'], ['News', 'news']];

function Drawer({ open, onClose }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const name = [user?.firstName, user?.secondName].filter(Boolean).join(' ') || 'Crypto Trader';
  const item = (to, icon, label) => (
    <Link to={to} className="drawer-item" onClick={onClose}><Icon name={icon} size={22} color="var(--primary)" />{label}</Link>
  );
  return (
    <>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`drawer ${open ? 'open' : ''}`}>
        <div className="drawer-head">
          <div className="avatar">{name[0].toUpperCase()}</div>
          <div className="dh-name">{name}</div>
          <div className="dh-mail">{user?.email}</div>
        </div>
        <nav>
          {item('/settings', 'settings', 'Settings')}
          {item('/help', 'help', 'Help & Support')}
          {item('/about', 'info', 'About')}
        </nav>
        <button className="btn-logout" onClick={() => setConfirm(true)}><Icon name="logout" size={18} />Log Out</button>
      </aside>
      {confirm && (
        <Modal title="Log Out" icon="logout" iconColor="#FF9500" onClose={() => setConfirm(false)}
          actions={<><button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => { logout(); nav('/login', { replace: true }); }}>Log Out</button></>}>
          <p className="muted center-text">Are you sure you want to log out?</p>
        </Modal>
      )}
    </>
  );
}

export default function Home() {
  const [tab, setTab] = useState(() => Number(sessionStorage.getItem('tab') || 0));
  const [open, setOpen] = useState(false);
  const go = (i) => { setTab(i); sessionStorage.setItem('tab', i); };
  return (
    <div className="home">
      <Drawer open={open} onClose={() => setOpen(false)} />
      <header className="appbar">
        <div className="appbar-in">
          <button className="menu-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" size={24} color="#fff" /></button>
          <div className="mini-logo"><Bitcoin size={20} color="#fff" /></div>
          <span className="appbar-title">CRYPTO TRACKER</span>
        </div>
      </header>
      <div className="container">
        <div className="tabbar" role="tablist">
          {TABS.map(([t, ic], i) => (
            <button key={t} role="tab" aria-selected={tab === i} className={tab === i ? 'active' : ''} onClick={() => go(i)}>
              <Icon name={ic} size={18} />{t}
            </button>
          ))}
        </div>
        {tab === 0 && <Markets />}
        {tab === 1 && <Favorites onExplore={() => go(0)} />}
        {tab === 2 && <News />}
      </div>
    </div>
  );
}
