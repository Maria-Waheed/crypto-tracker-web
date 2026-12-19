import { useEffect, useMemo, useRef, useState } from 'react';

const PRIMARY = '#1890ff';
let gid = 0;

/* Small sparkline used in every market card (MiniChart.dart) */
export function MiniChart({ data, color, width = 60, height = 30 }) {
  const id = useMemo(() => `mc${++gid}`, []);
  if (!data || data.length < 2) return <div style={{ width, height }} />;
  let min = Math.min(...data), max = Math.max(...data);
  if (min === max) { min -= 0.1; max += 0.1; }
  const pts = data.map((v, i) => [(i / (data.length - 1)) * width, height - ((v - min) / (max - min)) * height]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height} Z`;
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".3" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function useSize() {
  const ref = useRef(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(120, e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/* Animated smooth chart on the Markets tab (MarketOverviewChart.dart) */
export function OverviewChart({ data, height = 120 }) {
  const [ref, w] = useSize();
  const [t, setT] = useState(0);
  const id = useMemo(() => `oc${++gid}`, []);
  useEffect(() => {
    let raf, start;
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const step = (ts) => { start ??= ts; const p = Math.min(1, (ts - start) / 2000); setT(ease(p)); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  let min = Math.min(...data), max = Math.max(...data);
  const pad = (max - min) * 0.1; min -= pad; max += pad;
  const n = Math.max(2, Math.round(data.length * t));
  const pts = data.slice(0, n).map((v, i) => [(i / (data.length - 1)) * w, height - ((v - min) / (max - min)) * height]);
  let line = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    if (i === 1) line += ` L${pts[i][0]},${pts[i][1]}`;
    else { const cx = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) / 2; line += ` C${cx},${pts[i - 1][1]} ${cx},${pts[i][1]} ${pts[i][0]},${pts[i][1]}`; }
  }
  const last = pts[pts.length - 1];
  const area = `${line} L${last[0]},${height} L0,${height} Z`;
  return (
    <div ref={ref} style={{ width: '100%', height }}>
      <svg width={w} height={height} style={{ display: 'block', overflow: 'visible' }}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={PRIMARY} stopOpacity=".3" /><stop offset="1" stopColor={PRIMARY} stopOpacity="0" /></linearGradient></defs>
        <path d={area} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke={PRIMARY} strokeWidth="3" strokeLinecap="round" />
        {pts.filter((_, i) => i % 3 === 0).map((p, i) => (
          <g key={i}><circle cx={p[0]} cy={p[1]} r="6" fill={PRIMARY} opacity=".3" /><circle cx={p[0]} cy={p[1]} r="3" fill={PRIMARY} /></g>
        ))}
      </svg>
    </div>
  );
}

/* Interactive area chart with tooltip for the details page (SfCartesianChart AreaSeries) */
export function AreaChart({ points, days, symbol = '$' }) {
  const [ref, w] = useSize();
  const [hover, setHover] = useState(null);
  const id = useMemo(() => `ac${++gid}`, []);
  const H = 300, L = 62, R = 14, T = 16, B = 30;
  const xs = points.map((p) => p.date.getTime()), ys = points.map((p) => p.price);
  const xmin = Math.min(...xs), xmax = Math.max(...xs);
  let ymin = Math.min(...ys), ymax = Math.max(...ys);
  const padY = (ymax - ymin) * 0.08 || ymax * 0.01 || 1; ymin -= padY; ymax += padY;
  const X = (t) => L + ((t - xmin) / (xmax - xmin || 1)) * (w - L - R);
  const Y = (v) => T + (1 - (v - ymin) / (ymax - ymin)) * (H - T - B);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${X(p.date.getTime()).toFixed(1)},${Y(p.price).toFixed(1)}`).join(' ');
  const area = `${line} L${X(xmax)},${H - B} L${X(xmin)},${H - B} Z`;
  const fmtY = (v) => (Math.abs(v) >= 1000 ? v.toLocaleString(undefined, { maximumFractionDigits: 0 }) : v.toFixed(v < 1 ? 4 : 2));
  const fmtX = (t) => { const d = new Date(t); return days === 1 ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' }); };
  const yt = Array.from({ length: 5 }, (_, i) => ymin + ((ymax - ymin) * i) / 4);
  const xn = Math.min(5, Math.max(2, Math.floor(w / 110)));
  const xt = Array.from({ length: xn }, (_, i) => xmin + ((xmax - xmin) * i) / (xn - 1));

  function onMove(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    const t = xmin + ((x - L) / (w - L - R)) * (xmax - xmin);
    let best = 0, d = Infinity;
    for (let i = 0; i < xs.length; i++) { const dd = Math.abs(xs[i] - t); if (dd < d) { d = dd; best = i; } }
    setHover(best);
  }
  const hp = hover != null ? points[hover] : null;
  const tipX = hp ? Math.min(Math.max(X(hp.date.getTime()), 80), w - 80) : 0;
  return (
    <div ref={ref} style={{ width: '100%', height: H, position: 'relative' }}>
      <svg width={w} height={H} onMouseMove={onMove} onTouchMove={onMove} onMouseLeave={() => setHover(null)} onTouchEnd={() => setHover(null)} style={{ display: 'block', touchAction: 'pan-y' }}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={PRIMARY} stopOpacity=".35" /><stop offset="1" stopColor={PRIMARY} stopOpacity=".03" /></linearGradient></defs>
        {yt.map((v, i) => (
          <g key={i}><line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} className="grid-line" /><text x={L - 8} y={Y(v) + 4} textAnchor="end" className="axis-text">{fmtY(v)}</text></g>
        ))}
        {xt.map((t, i) => <text key={i} x={X(t)} y={H - 8} textAnchor={i === 0 ? 'start' : i === xt.length - 1 ? 'end' : 'middle'} className="axis-text">{fmtX(t)}</text>)}
        <path d={area} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke={PRIMARY} strokeWidth="3" strokeLinejoin="round" />
        {hp && (<g>
          <line x1={X(hp.date.getTime())} x2={X(hp.date.getTime())} y1={T} y2={H - B} stroke={PRIMARY} strokeDasharray="4 4" opacity=".7" />
          <circle cx={X(hp.date.getTime())} cy={Y(hp.price)} r="5" fill="#fff" stroke={PRIMARY} strokeWidth="3" />
        </g>)}
      </svg>
      {hp && (
        <div className="chart-tip" style={{ left: tipX, top: Math.max(4, Y(hp.price) - 64) }}>
          <b>{symbol}{fmtY(hp.price)}</b><span>{hp.date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      )}
    </div>
  );
}
