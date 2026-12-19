import { useEffect } from 'react';
import { useMarket } from '../context/MarketContext.jsx';
import { CURRENCIES } from '../lib/utils.js';
import Icon from './Icon.jsx';

export function CurrencySelector() {
  const { currency, changeCurrency } = useMarket();
  return (
    <label className="cur-select">
      <select value={currency} onChange={(e) => changeCurrency(e.target.value)} aria-label="Currency">
        {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.flag}  {c.label}</option>)}
      </select>
      <Icon name="chevron" size={18} />
    </label>
  );
}

export function Modal({ title, icon, iconColor = 'var(--primary)', children, onClose, actions }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        {icon && <div className="modal-icon" style={{ background: iconColor }}><Icon name={icon} size={30} color="#fff" /></div>}
        {title && <h3>{title}</h3>}
        {children}
        {actions && <div className="modal-actions">{actions}</div>}
      </div>
    </div>
  );
}

export function Spinner({ size = 40, white = false }) {
  return <div className="spinner" style={{ width: size, height: size, borderColor: white ? 'rgba(255,255,255,.3)' : 'rgba(24,144,255,.25)', borderTopColor: white ? '#fff' : 'var(--primary)' }} />;
}

export function LoadingState({ title, sub }) {
  return (
    <div className="center-state">
      <div className="grad-circle"><Spinner size={34} white /></div>
      <h3>{title}</h3><p className="muted">{sub}</p>
    </div>
  );
}
