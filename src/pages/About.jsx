import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext.jsx';
import Icon, { Bitcoin } from '../components/Icon.jsx';

const DEVS = [
  { name: 'Abdullah Rajput', reg: 'FA22-BCS-044', role: 'Lead Developer & UI/UX Designer', color: '#1890ff' },
  { name: 'Musadiq Jutt', reg: 'FA22-BCS-064', role: 'Backend Developer & Database Architect', color: '#34C759' },
];
const FEATURES = [
  ['shield', 'Enterprise Security', 'Advanced password validation with secure authentication', '#FF3B30'],
  ['activity', 'Real-time Charts', 'Beautiful interactive charts with live cryptocurrency data', '#1890ff'],
  ['layers', 'Dual API Integration', 'CoinGecko and Coinbase APIs for comprehensive market data', '#FF9500'],
  ['news', 'Crypto News', 'Latest cryptocurrency news with beautiful image layouts', '#34C759'],
  ['sun', 'Theme Customization', 'Light, dark, and system theme options with beautiful UI', '#9254de'],
];
const TECH = [['React', '#1890ff'], ['Vite', '#9254de'], ['React Router', '#FF3B30'], ['Context API', '#34C759'], ['SVG Charts', '#2f54eb'], ['CoinGecko API', '#13c2c2'], ['Coinbase API', '#0050b3'], ['Local Storage', '#FF9500']];
const CONTACT = [['school', 'Institution', 'COMSATS University Islamabad, Abbottabad Campus', '#1890ff'], ['clipboard', 'Program', 'Bachelor of Computer Science (BCS)', '#34C759'], ['calendar', 'Academic Year', '2022-2026', '#FF9500'], ['file', 'Project Type', 'Semester Project', '#9254de']];

export default function About() {
  const nav = useNavigate(); const toast = useToast();
  const copy = (t) => { navigator.clipboard?.writeText(t); toast(`Registration number copied: ${t}`, '#34C759'); };
  return (
    <div className="subpage">
      <header className="detail-bar"><button className="icon-btn" onClick={() => nav(-1)} aria-label="Back"><Icon name="back" size={24} /></button><h1>About</h1><span style={{ width: 40 }} /></header>
      <div className="about-hero">
        <div className="splash-logo sm"><Bitcoin size={44} color="#1890ff" /></div>
        <h2>Crypto Tracker</h2>
        <p>Professional Cryptocurrency Exchange Platform<br />Semester Project - COMSATS University</p>
        <span className="ver">Version 1.0.0</span>
      </div>
      <div className="detail-wrap">
        <h3 className="sec-title"><Icon name="code" size={20} color="var(--primary)" /> Developed By</h3>
        {DEVS.map((d) => (
          <div key={d.reg} className="dev-card" style={{ background: d.color + '1a', borderColor: d.color + '4d' }}>
            <div className="avatar" style={{ background: d.color }}>{d.name[0]}</div>
            <div style={{ flex: 1 }}><b>{d.name}</b><div className="muted small">{d.role}</div>
              <div className="reg" style={{ color: d.color }}>{d.reg}</div></div>
            <button className="icon-btn" onClick={() => copy(d.reg)} title="Copy registration number"><Icon name="copy" size={18} color={d.color} /></button>
          </div>))}
        <h3 className="sec-title"><Icon name="zap" size={20} color="var(--primary)" /> Key Features</h3>
        {FEATURES.map(([ic, t, d, c]) => (
          <div key={t} className="feat"><span className="sec-ic" style={{ background: c + '1a' }}><Icon name={ic} size={20} color={c} /></span><div><b>{t}</b><div className="muted small">{d}</div></div></div>))}
        <h3 className="sec-title"><Icon name="layers" size={20} color="var(--primary)" /> Technologies Used</h3>
        <div className="chips">{TECH.map(([t, c]) => <span key={t} className="chip" style={{ color: c, background: c + '1a', borderColor: c + '4d' }}>{t}</span>)}</div>
        <h3 className="sec-title"><Icon name="info" size={20} color="var(--primary)" /> Contact & Support</h3>
        {CONTACT.map(([ic, t, v, c]) => (
          <div key={t} className="feat"><span className="sec-ic" style={{ background: c + '1a' }}><Icon name={ic} size={20} color={c} /></span><div><div className="muted small">{t}</div><b>{v}</b></div></div>))}
        <p className="muted small center-text" style={{ margin: '28px 0 10px' }}>© 2024 Crypto Tracker. All rights reserved.<br />This semester project is developed for educational purposes.</p>
      </div>
    </div>
  );
}
