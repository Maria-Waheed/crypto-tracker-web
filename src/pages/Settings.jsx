import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useMarket } from '../context/MarketContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validatePassword } from '../lib/utils.js';
import Icon from '../components/Icon.jsx';
import { Modal } from '../components/Common.jsx';

const Section = ({ icon, title, children }) => (
  <section className="card sec"><h3 className="sec-h"><span className="sec-ic"><Icon name={icon} size={20} color="var(--primary)" /></span>{title}</h3>{children}</section>
);
const Switch = ({ title, sub, value, onChange }) => (
  <div className="row-tile"><div><b>{title}</b><small className="muted">{sub}</small></div>
    <button role="switch" aria-checked={value} className={`switch ${value ? 'on' : ''}`} onClick={() => onChange(!value)}><i /></button></div>
);
const Action = ({ title, sub, icon = 'chevron', onClick }) => (
  <button className="row-tile btn-row" onClick={onClick}><div><b>{title}</b><small className="muted">{sub}</small></div><Icon name="chevron" size={18} style={{ transform: 'rotate(-90deg)' }} color="var(--text2)" /></button>
);

export default function Settings() {
  const nav = useNavigate();
  const toast = useToast();
  const { theme, setTheme } = useTheme();
  const m = useMarket();
  const { user, changePassword } = useAuth();
  const [push, setPush] = useState(() => localStorage.getItem('push') !== 'false');
  const [bio, setBio] = useState(() => localStorage.getItem('bio') === 'true');
  const [modal, setModal] = useState(null);
  const [pw, setPw] = useState({ old: '', next: '', confirm: '' }); const [pwErr, setPwErr] = useState('');
  const intervals = [[10, '10 seconds'], [30, '30 seconds'], [60, '1 minute'], [300, '5 minutes']];

  async function savePw() {
    const v = validatePassword(pw.next);
    if (!pw.old) return setPwErr('Enter your current password');
    if (!v.isValid) return setPwErr('New password must have: ' + v.list.filter((r) => !r.met).map((r) => r.text).join(', '));
    if (pw.next !== pw.confirm) return setPwErr('Passwords do not match');
    try { await changePassword(pw.old, pw.next); setModal(null); setPw({ old: '', next: '', confirm: '' }); setPwErr(''); toast('Password updated successfully', '#34C759'); }
    catch (e) { setPwErr(e.message); }
  }
  function exportData() {
    const data = { exportedAt: new Date().toISOString(), account: user, favorites: m.favorites, currency: m.currency, theme };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'crypto-tracker-data.json'; a.click(); URL.revokeObjectURL(a.href);
    toast('Your data was downloaded', '#34C759');
  }
  const themes = [['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'System', 'monitor']];
  return (
    <div className="subpage">
      <header className="detail-bar"><button className="icon-btn" onClick={() => nav(-1)} aria-label="Back"><Icon name="back" size={24} /></button><h1>Settings</h1><span style={{ width: 40 }} /></header>
      <div className="detail-wrap">
        <Section icon="sun" title="Appearance">
          <b className="lbl">Theme</b>
          <div className="theme-opts">{themes.map(([k, t, ic]) => (
            <button key={k} className={theme === k ? 'on' : ''} onClick={() => setTheme(k)}><Icon name={ic} size={24} />{t}</button>))}</div>
          <b className="lbl">Default Currency</b>
          <label className="sort-select"><select value={m.currency} onChange={(e) => { m.changeCurrency(e.target.value); toast(`Currency set to ${e.target.value.toUpperCase()}`); }}>
            <option value="usd">USD</option><option value="inr">INR</option><option value="pkr">PKR</option></select><Icon name="chevron" size={18} /></label>
        </Section>
        <Section icon="bell" title="Notifications">
          <Switch title="Push Notifications" sub="Receive price alerts and updates" value={push} onChange={(v) => { setPush(v); localStorage.setItem('push', v); }} />
          <Switch title="Auto Refresh" sub="Automatically refresh market data" value={m.autoRefresh} onChange={m.setAutoRefresh} />
          {m.autoRefresh && (<><b className="lbl">Refresh Interval</b>
            <label className="sort-select"><select value={m.refreshSecs} onChange={(e) => m.setRefreshSecs(Number(e.target.value))}>{intervals.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select><Icon name="chevron" size={18} /></label></>)}
        </Section>
        <Section icon="shield" title="Security">
          <Switch title="Biometric Authentication" sub="Use fingerprint or face ID" value={bio} onChange={(v) => { setBio(v); localStorage.setItem('bio', v); }} />
        </Section>
        <Section icon="user" title="Account">
          <Action title="Change Password" sub="Update your account password" onClick={() => setModal('pw')} />
          <Action title="Export Data" sub="Download your account data" onClick={exportData} />
        </Section>
        <Section icon="info" title="App Information">
          {[['Version', '1.0.0'], ['Build', '2024.12.19'], ['Platform', 'React Web']].map(([k, v]) => <div key={k} className="info-row"><span className="muted">{k}</span><b>{v}</b></div>)}
          <Action title="Privacy Policy" sub="Read our privacy policy" onClick={() => setModal('privacy')} />
          <Action title="Terms of Service" sub="Read our terms of service" onClick={() => setModal('terms')} />
        </Section>
      </div>
      {modal === 'pw' && (
        <Modal title="Change Password" icon="lock" onClose={() => setModal(null)} actions={<><button className="btn-ghost" onClick={() => setModal(null)}>Cancel</button><button className="btn-primary" onClick={savePw}>Update</button></>}>
          {['old', 'next', 'confirm'].map((k, i) => (
            <label className="field" key={k}><span className="field-label">{['Current password', 'New password', 'Confirm new password'][i]}</span>
              <span className="input-wrap"><input type="password" value={pw[k]} onChange={(e) => setPw({ ...pw, [k]: e.target.value })} /></span></label>))}
          {pwErr && <p className="field-err">{pwErr}</p>}
        </Modal>)}
      {(modal === 'privacy' || modal === 'terms') && (
        <Modal title={modal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'} icon="file" onClose={() => setModal(null)} actions={<button className="btn-primary block" onClick={() => setModal(null)}>Close</button>}>
          <p className="muted" style={{ lineHeight: 1.6 }}>{modal === 'privacy'
            ? 'Crypto Tracker is a semester project. Your account, favorites and settings are stored only in this browser (local storage) and are never sold or shared. Market data is requested from public CoinGecko and Coinbase APIs.'
            : 'Crypto Tracker is built for educational purposes. Prices are informational only and are not financial advice. Use the app at your own risk.'}</p>
        </Modal>)}
    </div>
  );
}
