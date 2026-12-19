import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { isEmail, validatePassword } from '../lib/utils.js';
import Icon, { Bitcoin } from '../components/Icon.jsx';
import { Modal, Spinner } from '../components/Common.jsx';

function Field({ label, icon, type = 'text', value, onChange, placeholder, error, right, autoComplete }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className={`input-wrap ${error ? 'bad' : ''}`}>
        <Icon name={icon} size={18} color="var(--text2)" />
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} />
        {right}
      </span>
      {error && <span className="field-err">{error}</span>}
    </label>
  );
}
const PwToggle = ({ show, set }) => (
  <button type="button" className="icon-btn" onClick={() => set(!show)} aria-label="Toggle password visibility"><Icon name={show ? 'eyeOff' : 'eye'} size={18} color="var(--text2)" /></button>
);

function Shell({ title, sub, children }) {
  return (
    <div className="auth-page">
      <div className="auth-top">
        <div className="auth-logo"><Bitcoin size={40} color="#fff" /></div>
        <h1>{title}</h1><p>{sub}</p>
      </div>
      <div className="auth-card">{children}</div>
    </div>
  );
}

export function Login() {
  const { login, emailExists } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [show, setShow] = useState(false);
  const [errs, setErrs] = useState({}); const [busy, setBusy] = useState(false); const [forgot, setForgot] = useState(false);
  const [fEmail, setFEmail] = useState(''); const [fErr, setFErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    const er = {};
    if (!email.trim()) er.email = 'Email is required'; else if (!isEmail(email)) er.email = 'Please enter a valid email';
    if (!pw) er.pw = 'Password is required';
    setErrs(er); if (Object.keys(er).length) return;
    setBusy(true);
    try { await login(email, pw); toast('Login successful!', '#34C759'); nav('/home', { replace: true }); }
    catch (x) { toast(x.message, '#ff4d4f'); }
    setBusy(false);
  }
  function sendReset() {
    if (!isEmail(fEmail)) return setFErr('Please enter a valid email');
    if (!emailExists(fEmail)) return setFErr('No user found for that email.');
    setForgot(false); setFEmail(''); setFErr('');
    toast('Password reset link sent to your email', '#34C759');
  }
  return (
    <Shell title="Welcome Back" sub="Sign in to your account">
      <form onSubmit={submit} noValidate>
        <Field label="Email" icon="mail" type="email" value={email} onChange={setEmail} placeholder="Enter your email" error={errs.email} autoComplete="email" />
        <Field label="Password" icon="lock" type={show ? 'text' : 'password'} value={pw} onChange={setPw} placeholder="Enter your password" error={errs.pw} autoComplete="current-password" right={<PwToggle show={show} set={setShow} />} />
        <button className="btn-primary block" disabled={busy}>{busy ? <Spinner size={22} white /> : 'Sign In'}</button>
        <button type="button" className="link-btn center" onClick={() => setForgot(true)}>Forgot Password?</button>
        <p className="auth-foot">Don't have an account? <Link to="/register">Sign Up</Link></p>
      </form>
      {forgot && (
        <Modal title="Reset Password" icon="mail" onClose={() => setForgot(false)}
          actions={<><button className="btn-ghost" onClick={() => setForgot(false)}>Cancel</button><button className="btn-primary" onClick={sendReset}>Send Reset Link</button></>}>
          <p className="muted center-text">Enter your email and we'll send you a reset link.</p>
          <Field label="Email" icon="mail" value={fEmail} onChange={setFEmail} placeholder="Enter your email" error={fErr} />
        </Modal>
      )}
    </Shell>
  );
}

export function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [f, setF] = useState({ firstName: '', secondName: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false); const [show2, setShow2] = useState(false);
  const [errs, setErrs] = useState({}); const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const pv = validatePassword(f.password);

  async function submit(e) {
    e.preventDefault();
    const er = {};
    if (!f.firstName.trim()) er.firstName = 'First name is required';
    if (!f.secondName.trim()) er.secondName = 'Last name is required';
    if (!f.email.trim()) er.email = 'Email is required'; else if (!isEmail(f.email)) er.email = 'Please enter a valid email';
    if (!f.password) er.password = 'Password is required'; else if (!pv.isValid) er.password = 'Password does not meet all requirements';
    if (!f.confirm) er.confirm = 'Please confirm your password'; else if (f.confirm !== f.password) er.confirm = 'Passwords do not match';
    setErrs(er); if (Object.keys(er).length) return;
    setBusy(true);
    try { await register(f); toast('Account created successfully!', '#34C759'); nav('/home', { replace: true }); }
    catch (x) { toast(x.message, '#ff4d4f'); }
    setBusy(false);
  }
  return (
    <Shell title="Create Account" sub="Join Crypto Tracker today">
      <form onSubmit={submit} noValidate>
        <div className="two-col">
          <Field label="First Name" icon="user" value={f.firstName} onChange={set('firstName')} placeholder="Enter your first name" error={errs.firstName} />
          <Field label="Last Name" icon="user" value={f.secondName} onChange={set('secondName')} placeholder="Enter your last name" error={errs.secondName} />
        </div>
        <Field label="Email" icon="mail" type="email" value={f.email} onChange={set('email')} placeholder="Enter your email" error={errs.email} autoComplete="email" />
        <Field label="Password" icon="lock" type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} placeholder="Create a strong password" error={errs.password} autoComplete="new-password" right={<PwToggle show={show} set={setShow} />} />
        {f.password && (
          <div className="pw-box">
            <div className="meter"><i style={{ width: `${(pv.strength / 5) * 100}%`, background: pv.color }} /></div>
            <div className="pw-strength" style={{ color: pv.color }}>Password strength: {pv.text}</div>
            <ul className="rules">{pv.list.map((r) => <li key={r.key} className={r.met ? 'ok' : ''}>{r.met ? '✓' : '✗'} {r.text}</li>)}</ul>
          </div>
        )}
        <Field label="Confirm Password" icon="lock" type={show2 ? 'text' : 'password'} value={f.confirm} onChange={set('confirm')} placeholder="Confirm your password" error={errs.confirm} autoComplete="new-password" right={<PwToggle show={show2} set={setShow2} />} />
        <button className="btn-primary block" disabled={busy}>{busy ? <Spinner size={22} white /> : 'Create Account'}</button>
        <p className="auth-foot">Already have an account? <Link to="/login">Sign In</Link></p>
      </form>
    </Shell>
  );
}
