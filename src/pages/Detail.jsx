import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMarket } from '../context/MarketContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { CURRENCIES, convertedValue, currencySymbol, formatPrice, priceFor } from '../lib/utils.js';
import { getGraph } from '../lib/api.js';
import Icon from '../components/Icon.jsx';
import { AreaChart } from '../components/Charts.jsx';
import { Spinner } from '../components/Common.jsx';

const RANGES = [['1D', 1], ['7D', 7], ['28D', 28], ['90D', 90]];

function Item({ title, value, right }) {
  return <div className={`detail-item ${right ? 'right' : ''}`}><b>{title}</b><span>{value}</span></div>;
}

export default function Detail() {
  const { id } = useParams();
  const nav = useNavigate();
  const m = useMarket();
  const toast = useToast();
  const coin = m.getById(id);
  const [range, setRange] = useState(0);
  const [g, setG] = useState({ loading: true, points: [], source: '', error: null });
  const reqId = useRef(0);

  async function load(i = range) {
    if (!coin) return;
    const my = ++reqId.current;
    setG((p) => ({ ...p, loading: true, error: null }));
    try {
      const r = await getGraph(coin, RANGES[i][1], m.currency, m.dataSource.includes('Coinbase') && !m.dataSource.includes('CoinGecko'));
      if (my === reqId.current) setG({ loading: false, points: r.points, source: r.source, error: null });
    } catch { if (my === reqId.current) setG({ loading: false, points: [], source: '', error: 'Failed to load graph data' }); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id, !!coin, m.currency]);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  if (m.loading && !coin) return <div className="center-state" style={{ minHeight: '100vh' }}><Spinner /></div>;
  if (!coin) return (
    <div className="center-state" style={{ minHeight: '100vh' }}>
      <h3>Coin not found</h3><p className="muted">This coin isn't in the current market list.</p>
      <button className="btn-primary" onClick={() => nav('/home')}>Back to Markets</button>
    </div>
  );

  const fav = m.isFavorite(coin.id);
  const pos = coin.change24 >= 0;
  const cs = currencySymbol(m.currency);
  const scale = (f, d) => cs + convertedValue(coin, f, m.currency).toFixed(d);

  return (
    <div className="detail-page">
      <header className="detail-bar">
        <button className="icon-btn" onClick={() => nav(-1)} aria-label="Back"><Icon name="back" size={24} /></button>
        <h1>{coin.name}</h1>
        <button className="icon-btn" key={String(fav)} onClick={() => { m.toggleFavorite(coin.id); toast(fav ? `${coin.name} removed from favorites` : `${coin.name} added to favorites`, fav ? '#FF9500' : '#34C759'); }}
          aria-label={fav ? 'Remove from favorites' : 'Add to favorites'} title={fav ? 'Remove from favorites' : 'Add to favorites'}>
          <Icon name="heart" size={28} color={fav ? '#FF3B30' : 'currentColor'} fill={fav} />
        </button>
      </header>
      <div className="detail-wrap">
        <div className="toggle-group">
          {RANGES.map(([t], i) => <button key={t} className={range === i ? 'on' : ''} onClick={() => { setRange(i); load(i); }}>{t}</button>)}
        </div>
        <div className="chart-box">
          {g.loading ? <div className="center-state tight"><Spinner /><p className="muted">Loading chart data...</p></div>
            : g.error ? <div className="center-state tight"><Icon name="alert" size={48} color="#FF9500" /><p style={{ color: '#FF9500' }}>{g.error}</p><button className="btn-primary" onClick={() => load()}><Icon name="refresh" size={18} /> Retry</button></div>
            : !g.points.length ? <div className="center-state tight"><Icon name="activity" size={48} color="var(--primary)" /><p className="muted">No chart data available</p></div>
            : <AreaChart points={g.points} days={RANGES[range][1]} symbol={cs} />}
        </div>
        {g.points.length > 0 && <div className="src-tag"><Icon name="activity" size={14} color="var(--primary)" /> Chart data: {g.source}</div>}

        <div className="price-tile">
          {coin.image ? <img src={coin.image} alt="" className="coin-img lg" /> : <div className="coin-badge lg">{coin.symbol.slice(0, 2).toUpperCase()}</div>}
          <div>
            <div className="pt-name">{coin.name} ({coin.symbol.toUpperCase()})</div>
            <div className="pt-price">{formatPrice(coin, m.currency)}</div>
          </div>
        </div>

        <h3 className="sec-title">Price Change (24h)</h3>
        <div className="change-val" style={{ color: pos ? '#34C759' : '#FF3B30' }}>
          {pos ? '+' : ''}{coin.changePct24.toFixed(2)}% ({pos ? '+' : ''}{coin.change24.toFixed(4)})
        </div>

        <section className="card">
          <h3>Price in Different Currencies</h3>
          {CURRENCIES.map((c) => {
            const sel = m.currency === c.code;
            return (
              <div key={c.code} className={`cur-row ${sel ? 'sel' : ''}`}>
                <span style={{ fontSize: 20 }}>{c.flag}</span><span style={{ flex: 1, fontWeight: sel ? 700 : 400 }}>{c.name}</span>
                <b style={{ color: sel ? '#1890ff' : 'inherit' }}>{currencySymbol(c.code)}{priceFor(coin, c.code).toFixed(c.code === 'usd' ? 4 : 2)}</b>
              </div>);
          })}
        </section>

        <div className="detail-grid">
          <Item title="Market Cap" value={scale('marketCap', 2)} /><Item right title="Market Cap Rank" value={`#${coin.rank}`} />
          <Item title="Low 24h" value={scale('low24', 4)} /><Item right title="High 24h" value={scale('high24', 4)} />
          <Item title="Circulating Supply" value={Math.trunc(coin.supply).toLocaleString('en-US')} /><span />
          <Item title="All Time Low" value={coin.atl.toFixed(4)} /><Item right title="All Time High" value={coin.ath.toFixed(4)} />
        </div>
      </div>
    </div>
  );
}
