import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getMarkets, getCoinbasePrices, sampleFor } from '../lib/api.js';

const Ctx = createContext(null);
const CODES = ['usd', 'inr', 'pkr'];
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

function normalize(m, currency) {
  const n = (v) => (typeof v === 'number' ? v : parseFloat(v) || 0);
  return {
    id: m.id, symbol: m.symbol || '', name: m.name || 'Unknown', image: m.image || '',
    currentPrice: n(m.current_price), marketCap: n(m.market_cap), rank: m.market_cap_rank ?? 0,
    high24: n(m.high_24h), low24: n(m.low_24h), change24: n(m.price_change_24h),
    changePct24: n(m.price_change_percentage_24h), supply: n(m.circulating_supply),
    ath: n(m.ath), atl: n(m.atl), sparkline: m.sparkline_in_7d?.price || null,
    prices: { [currency]: n(m.current_price) }, currency, coinbasePrice: null,
  };
}

export function MarketProvider({ children }) {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [offline, setOffline] = useState(false);
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || 'usd');
  const [favorites, setFavorites] = useState(() => read('favorites', []));
  const [dataSource, setDataSource] = useState('CoinGecko');
  const [autoRefresh, setAutoRefresh] = useState(() => read('autoRefresh', true));
  const [refreshSecs, setRefreshSecs] = useState(() => read('refreshSecs', 30));
  const all = useRef({}); // currency -> raw list
  const req = useRef(0);

  useEffect(() => { localStorage.setItem('favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem('currency', currency); }, [currency]);
  useEffect(() => { localStorage.setItem('autoRefresh', JSON.stringify(autoRefresh)); }, [autoRefresh]);
  useEffect(() => { localStorage.setItem('refreshSecs', JSON.stringify(refreshSecs)); }, [refreshSecs]);

  const mergePrices = useCallback((list) => {
    list.forEach((c) => CODES.forEach((code) => {
      const m = all.current[code]?.find((x) => x.id === c.id);
      if (m && Number.isFinite(parseFloat(m.current_price))) c.prices[code] = parseFloat(m.current_price);
    }));
    return list;
  }, []);

  const fetchData = useCallback(async (cur = currency, silent = false) => {
    const my = ++req.current;
    if (!silent) setLoading(true);
    setError(null);
    const res = await getMarkets(cur);
    if (my !== req.current) return;
    const list = res.data.map((m) => normalize(m, cur));
    all.current[cur] = res.data;
    if (res.offline) CODES.forEach((c) => { all.current[c] = sampleFor(c); });
    setOffline(res.offline);
    setMarkets(mergePrices(list));
    setDataSource('CoinGecko');
    setLoading(false);
    // other currencies slowly in the background (skip when offline)
    if (!res.offline) {
      for (const code of CODES.filter((c) => c !== cur)) {
        await new Promise((r) => setTimeout(r, 1500));
        if (my !== req.current) return;
        const r2 = await getMarkets(code);
        if (r2.offline) break;
        all.current[code] = r2.data;
        setMarkets((prev) => prev.map((c) => ({ ...c, prices: { ...c.prices } })).map((c) => mergePrices([c])[0]));
      }
    }
  }, [currency, mergePrices]);

  const changeCurrency = (c) => { if (c !== currency) setCurrency(c); };
  useEffect(() => { fetchData(currency); /* eslint-disable-next-line */ }, [currency]);

  // auto refresh (Settings)
  useEffect(() => {
    if (!autoRefresh) return;
    const t = setInterval(() => { if (dataSource === 'CoinGecko') fetchData(currency, true); }, refreshSecs * 1000);
    return () => clearInterval(t);
  }, [autoRefresh, refreshSecs, currency, dataSource, fetchData]);

  const cbCode = currency.toUpperCase();
  async function fetchCoinbaseData() {
    setLoading(true);
    const res = await getMarkets(currency);
    const list = mergePrices(res.data.map((m) => normalize(m, currency)));
    const cb = await getCoinbasePrices(list.slice(0, 20).map((c) => c.id), cbCode);
    if (!Object.keys(cb).length) { setDataSource('CoinGecko'); setMarkets(list); setLoading(false); return false; }
    list.forEach((c) => { if (cb[c.id]) { c.currentPrice = cb[c.id]; c.prices[currency] = cb[c.id]; c.coinbasePrice = cb[c.id]; } });
    setMarkets(list); setDataSource('Coinbase'); setLoading(false); return true;
  }
  async function fetchHybridData() {
    setLoading(true);
    const res = await getMarkets(currency);
    const list = mergePrices(res.data.map((m) => normalize(m, currency)));
    const cb = await getCoinbasePrices(list.slice(0, 10).map((c) => c.id), cbCode);
    list.forEach((c) => { if (cb[c.id]) c.coinbasePrice = cb[c.id]; });
    setMarkets(list); setDataSource(Object.keys(cb).length ? 'CoinGecko + Coinbase' : 'CoinGecko'); setLoading(false);
    return Object.keys(cb).length > 0;
  }
  async function useCoinGecko() { await fetchData(currency); }

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const isFavorite = (id) => favSet.has(id);
  const toggleFavorite = (id) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const clearFavorites = () => setFavorites([]);
  const getById = (id) => markets.find((c) => c.id === id);

  return (
    <Ctx.Provider value={{
      markets, loading, error, offline, currency, changeCurrency, favorites, isFavorite, toggleFavorite, clearFavorites,
      dataSource, fetchData: () => fetchData(currency), retry: () => fetchData(currency), fetchCoinbaseData, fetchHybridData,
      useCoinGecko, getById, autoRefresh, setAutoRefresh, refreshSecs, setRefreshSecs,
    }}>{children}</Ctx.Provider>
  );
}
export const useMarket = () => useContext(Ctx);
