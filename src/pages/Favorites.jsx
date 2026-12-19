import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMarket } from '../context/MarketContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatPrice } from '../lib/utils.js';
import Icon from '../components/Icon.jsx';
import CryptoCard, { DOWN, UP } from '../components/CryptoCard.jsx';
import { LoadingState } from '../components/Common.jsx';

export default function Favorites({ onExplore }) {
  const m = useMarket();
  const toast = useToast();
  const nav = useNavigate();
  const [grid, setGrid] = useState(false);
  const [sort, setSort] = useState('name');
  if (m.loading) return <LoadingState title="Loading Favorites..." sub="Fetching your coins" />;

  const favs = m.markets.filter((c) => m.isFavorite(c.id)).sort((a, b) =>
    sort === 'name' ? a.name.localeCompare(b.name) : sort === 'price' ? b.currentPrice - a.currentPrice : b.changePct24 - a.changePct24);

  if (!favs.length) {
    return (
      <div className="center-state">
        <div className="empty-circle"><Icon name="heart" size={60} color="#bfbfbf" /></div>
        <h2 className="muted" style={{ fontWeight: 700 }}>No Favorites Yet</h2>
        <p className="muted">Start adding cryptocurrencies to your favorites<br />by tapping the heart icon</p>
        <button className="btn-primary" onClick={onExplore}><Icon name="up" size={18} /> Explore Markets</button>
      </div>
    );
  }
  return (
    <div className="fade-in">
      <section className="fav-head">
        <div className="fav-title"><Icon name="heart" size={24} color="#FF3B30" fill /> <h2>My Favorites</h2>
          <span className="pill primary" style={{ marginLeft: 'auto' }}>{favs.length} {favs.length === 1 ? 'coin' : 'coins'}</span></div>
        <div className="fav-controls">
          <label className="sort-select"><select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">Sort by Name</option><option value="price">Sort by Price</option><option value="change">Sort by Change</option></select><Icon name="sort" size={18} /></label>
          <div className="view-toggle">
            <button className={!grid ? 'on' : ''} onClick={() => setGrid(false)} title="List View"><Icon name="list" size={20} /></button>
            <button className={grid ? 'on' : ''} onClick={() => setGrid(true)} title="Grid View"><Icon name="grid" size={20} /></button>
          </div>
        </div>
      </section>
      {!grid ? <div className="list">{favs.map((c) => <CryptoCard key={c.id} coin={c} />)}</div> : (
        <div className="fav-grid">
          {favs.map((c) => { const pos = c.changePct24 >= 0, col = pos ? UP : DOWN; return (
            <div key={c.id} className="fav-card" onClick={() => nav(`/coin/${c.id}`)}>
              <div className="fav-card-top">
                {c.image ? <img src={c.image} alt="" className="coin-img" /> : <div className="coin-badge sm">{c.symbol.slice(0, 2).toUpperCase()}</div>}
                <button className="heart-mini" onClick={(e) => { e.stopPropagation(); m.toggleFavorite(c.id); toast(`${c.name} removed from favorites`, '#FF9500'); }}><Icon name="heart" size={18} color="#FF3B30" fill /></button>
              </div>
              <b>{c.name}</b><span className="muted tiny">{c.symbol.toUpperCase()}</span>
              <div className="fav-price">{formatPrice(c, m.currency)}</div>
              <span className="chg sm" style={{ color: col, background: pos ? 'rgba(52,199,89,.12)' : 'rgba(255,59,48,.12)' }}>{pos ? '+' : ''}{c.changePct24.toFixed(2)}%</span>
            </div>); })}
        </div>
      )}
    </div>
  );
}
