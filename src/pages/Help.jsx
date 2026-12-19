import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

const FAQ = [
  ['How do I add a coin to favorites?', 'Open any coin from the Markets tab and tap the heart icon in the top bar. Your favorites appear in the Favorites tab and stay saved in your browser.'],
  ['How do I change the currency?', 'Use the currency selector (USD / INR / PKR) at the top of the Markets tab, or set a default currency in Settings.'],
  ['What does "Switch API" do?', 'It lets you choose the data source: CoinGecko, Coinbase, or Hybrid which shows both prices side by side with the price difference.'],
  ['Why is the chart showing "Sample data"?', 'The public chart API has request limits. When it is busy the app falls back to generated data. Tap a time range again after a minute to retry.'],
  ['How do I switch to dark mode?', 'Go to Settings > Appearance and pick Light, Dark or System.'],
  ['How often are prices refreshed?', 'Automatic refresh can be turned on or off, and its interval set, in Settings > Notifications.'],
];
export default function Help() {
  const nav = useNavigate(); const [open, setOpen] = useState(0);
  return (
    <div className="subpage">
      <header className="detail-bar"><button className="icon-btn" onClick={() => nav(-1)} aria-label="Back"><Icon name="back" size={24} /></button><h1>Help & Support</h1><span style={{ width: 40 }} /></header>
      <div className="detail-wrap">
        {FAQ.map(([q, a], i) => (
          <div key={q} className="card faq">
            <button onClick={() => setOpen(open === i ? -1 : i)}><b>{q}</b><Icon name="chevron" size={18} style={{ transform: open === i ? 'rotate(180deg)' : 'none', transition: '.2s' }} /></button>
            {open === i && <p className="muted">{a}</p>}
          </div>))}
        <section className="card"><h3>Still need help?</h3><p className="muted">Contact the developers: Abdullah Rajput (FA22-BCS-044) or Musadiq Jutt (FA22-BCS-064), COMSATS University Islamabad, Abbottabad Campus.</p></section>
      </div>
    </div>
  );
}
