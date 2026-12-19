import { useNavigate } from 'react-router-dom';
import { useMarket } from '../context/MarketContext.jsx';
import { currencySymbol, convertedValue, formatCap, formatPrice, initials, sampleData } from '../lib/utils.js';
import { MiniChart } from './Charts.jsx';
import Icon from './Icon.jsx';

export const UP = '#34C759', DOWN = '#FF3B30';

export function chartFor(c) {
  if (c.sparkline?.length > 1) { const s = c.sparkline; return s.slice(-Math.min(s.length, 48)); }
  return sampleData(c.id, c.changePct24 >= 0, 15);
}

export default function CryptoCard({ coin }) {
  const nav = useNavigate();
  const { currency } = useMarket();
  const pct = coin.changePct24 || 0, pos = pct >= 0, color = pos ? UP : DOWN;
  const hasCb = coin.coinbasePrice > 0;
  const diff = hasCb && coin.currentPrice ? ((coin.coinbasePrice - coin.currentPrice) / coin.currentPrice) * 100 : 0;
  return (
    <button className="crypto-card" onClick={() => nav(`/coin/${coin.id}`)}>
      <div className="coin-badge">{initials(coin.symbol)}</div>
      <div className="coin-mid">
        <div className="coin-name">{coin.name}</div>
        <div className="coin-sub">
          <span className="muted">{coin.symbol.toUpperCase()}</span>
          <MiniChart data={chartFor(coin)} color={color} width={60} height={30} />
        </div>
      </div>
      <div className="coin-right">
        <div className="coin-price">{formatPrice(coin, currency)}</div>
        <div className="muted tiny">MCap: {currencySymbol(currency)}{formatCap(convertedValue(coin, 'marketCap', currency))}</div>
        {hasCb && (
          <div className="cb-row">
            <Icon name="swap" size={10} color="#FF9500" /> CB: {currencySymbol(currency)}{coin.coinbasePrice.toFixed(currency === 'usd' ? 4 : 2)}
            <span className="cb-diff" style={{ color: diff >= 0 ? '#34C759' : '#FF3B30', background: diff >= 0 ? 'rgba(52,199,89,.12)' : 'rgba(255,59,48,.12)' }}>{diff === 0 ? 'N/A' : `${diff > 0 ? '+' : ''}${diff.toFixed(2)}%`}</span>
          </div>
        )}
        <div className="chg" style={{ color, background: pos ? 'rgba(52,199,89,.12)' : 'rgba(255,59,48,.12)' }}>
          <Icon name={pos ? 'arrowUp' : 'arrowDown'} size={12} stroke={2.5} />{Math.abs(pct).toFixed(2)}%
        </div>
      </div>
    </button>
  );
}
