import { useMemo, useState } from 'react';
import { useMarket } from '../context/MarketContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { marketOverviewData } from '../lib/utils.js';
import Icon from '../components/Icon.jsx';
import { OverviewChart } from '../components/Charts.jsx';
import CryptoCard from '../components/CryptoCard.jsx';
import { CurrencySelector, LoadingState, Modal } from '../components/Common.jsx';

function Stat({ title, value, icon, color, emoji }) {
  return (
    <div className="stat" style={{ borderColor: color + '33', boxShadow: `0 6px 15px ${color}1a` }}>
      <div className="stat-top"><span style={{ fontSize: 24 }}>{emoji}</span><span className="stat-ic" style={{ background: color + '1a' }}><Icon name={icon} size={20} color={color} /></span></div>
      <div className="stat-title">{title}</div>
      <div className="stat-val">{value}</div>
    </div>
  );
}

function SourceOption({ title, desc, icon, color, selected, onClick }) {
  return (
    <button className="src-opt" onClick={onClick} style={{ borderColor: selected ? color : 'var(--border)', background: selected ? color + '1a' : 'var(--card)', borderWidth: selected ? 2 : 1 }}>
      <span className="src-ic" style={{ background: color + '1a' }}><Icon name={icon} size={20} color={color} /></span>
      <span style={{ flex: 1, textAlign: 'left' }}>
        <b style={{ color: selected ? color : 'inherit' }}>{title}</b>{selected && <Icon name="check" size={16} color={color} style={{ marginLeft: 6, verticalAlign: -3 }} />}
        <small className="muted" style={{ display: 'block' }}>{desc}</small>
      </span>
    </button>
  );
}

export default function Markets() {
  const m = useMarket();
  const toast = useToast();
  const [dlg, setDlg] = useState(false);
  const overview = useMemo(() => {
    const btc = m.markets.find((c) => c.id === 'bitcoin');
    return btc?.sparkline?.length > 24 ? btc.sparkline.slice(-24) : marketOverviewData();
  }, [m.markets]);
  const trend = ((overview[overview.length - 1] - overview[0]) / overview[0]) * 100;

  if (m.loading) return <LoadingState title="Loading Market Data..." sub="Fetching real-time crypto prices" />;
  if (!m.markets.length) {
    return (
      <div className="center-state">
        <div className="err-circle"><Icon name="alert" size={40} color="#FF3B30" /></div>
        <h3>No Data Available</h3><p className="muted">{m.error || 'Unable to fetch market data at the moment'}</p>
        <button className="btn-primary" onClick={m.retry}><Icon name="refresh" size={18} /> Retry</button>
      </div>
    );
  }
  const top = (dir) => m.markets.reduce((a, b) => ((a.changePct24 > b.changePct24) === (dir === 'gain') ? a : b));
  const g = top('gain'), l = top('lose');
  const pick = async (fn, label) => { setDlg(false); const ok = await fn(); if (ok === false) toast(`${label} unavailable - showing CoinGecko data`, '#FF9500'); };

  return (
    <div className="fade-in">
      {m.offline && <div className="banner warn"><Icon name="wifiOff" size={16} /> API not reachable right now - showing offline sample data. <button className="link-btn" onClick={m.retry}>Retry</button></div>}
      <section className="hero-card">
        <div className="hero-ic"><Icon name="up" size={28} color="#fff" /></div>
        <div className="hero-txt"><h2>Crypto Markets</h2><p className="muted">Real-time cryptocurrency prices & analytics</p></div>
        <CurrencySelector />
        <button className="icon-btn refresh" onClick={() => { m.fetchData(); toast('Refreshing market data...'); }} aria-label="Refresh"><Icon name="refresh" size={20} color="var(--primary)" /></button>
      </section>

      <section className="overview">
        <div className="ov-head">
          <div className="hero-ic sm"><Icon name="activity" size={20} color="#fff" /></div>
          <div style={{ flex: 1 }}><h3>Market Overview</h3><p className="muted">24H Performance Trend</p></div>
          <span className="pill" style={{ color: trend >= 0 ? '#34C759' : '#FF3B30', background: trend >= 0 ? 'rgba(52,199,89,.12)' : 'rgba(255,59,48,.12)' }}>
            <Icon name={trend >= 0 ? 'up' : 'down'} size={16} /> {trend >= 0 ? '+' : ''}{trend.toFixed(1)}%
          </span>
        </div>
        <OverviewChart data={overview} height={120} />
      </section>

      <div className="stats">
        <Stat title="Total Coins" value={m.markets.length} icon="activity" color="#FF9500" emoji="🪙" />
        <Stat title="Top Gainer" value={`${g.symbol.toUpperCase()} ${g.changePct24 >= 0 ? '+' : ''}${g.changePct24.toFixed(1)}%`} icon="up" color="#34C759" emoji="📈" />
        <Stat title="Top Loser" value={`${l.symbol.toUpperCase()} ${l.changePct24.toFixed(1)}%`} icon="down" color="#FF3B30" emoji="📉" />
      </div>

      <div className="info-bar">
        <Icon name="info" size={16} color="var(--primary)" />
        <span>Showing {m.markets.length} cryptocurrencies • Data: {m.dataSource}</span>
        <button className="switch-api" onClick={() => setDlg(true)}><Icon name="swap" size={14} color="#FF9500" /> Switch API</button>
      </div>

      <div className="list">{m.markets.map((c) => <CryptoCard key={c.id} coin={c} />)}</div>

      {dlg && (
        <Modal title="Choose Data Source" icon="globe" iconColor="#FF9500" onClose={() => setDlg(false)}
          actions={<button className="btn-primary block" onClick={() => setDlg(false)}>Close</button>}>
          <p className="muted center-text">Select your preferred cryptocurrency data provider</p>
          <SourceOption title="CoinGecko" desc="Comprehensive market data with 100+ cryptocurrencies" icon="up" color="#34C759" selected={m.dataSource === 'CoinGecko'} onClick={() => pick(m.useCoinGecko, 'CoinGecko')} />
          <SourceOption title="Coinbase" desc="Real-time prices from Coinbase exchange" icon="activity" color="#1890ff" selected={m.dataSource === 'Coinbase'} onClick={() => pick(m.fetchCoinbaseData, 'Coinbase')} />
          <SourceOption title="Hybrid (Both)" desc="Combined data from CoinGecko + Coinbase" icon="layers" color="#9254de" selected={m.dataSource.includes('Coinbase') && m.dataSource.includes('CoinGecko')} onClick={() => pick(m.fetchHybridData, 'Hybrid')} />
        </Modal>
      )}
    </div>
  );
}
