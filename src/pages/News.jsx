import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { LoadingState } from '../components/Common.jsx';

const NEWS = [
  ['Bitcoin Reaches New All-Time High in 2024', 'Bitcoin continues its upward trajectory as institutional adoption increases worldwide. Major corporations and investment funds are adding BTC to their portfolios, driving unprecedented demand.', 'photo-1518546305927-5a555bb7020d', 'CoinDesk'],
  ['Ethereum 2.0 Staking Rewards Surge', 'Ethereum staking rewards see significant improvement following recent network upgrades. The transition to proof-of-stake has made ETH more attractive to long-term investors.', 'photo-1639762681485-074b7f938ba0', 'Ethereum Foundation'],
  ['DeFi Market Explodes with $200B TVL', 'Decentralized Finance protocols continue to attract billions in total value locked. New innovative protocols are launching daily, revolutionizing traditional finance.', 'photo-1559526324-4b87b5e36e44', 'DeFi Pulse'],
  ['Central Banks Explore Digital Currencies', 'Major central banks worldwide are accelerating their research into Central Bank Digital Currencies (CBDCs), with several pilot programs already underway.', 'photo-1560472354-b33ff0c44a43', 'Reuters'],
  ['NFT Market Shows Signs of Recovery', 'After a challenging period, the NFT market is showing signs of recovery with new utility-focused projects gaining traction among collectors and investors.', 'photo-1640161704729-cbe966a08476', 'NFT News'],
  ['Crypto Regulation Framework Advances', 'Governments worldwide are making progress on comprehensive cryptocurrency regulation frameworks, providing much-needed clarity for the industry.', 'photo-1450101499163-c8848c66ca85', 'Bloomberg'],
].map(([heading, description, img, source]) => ({ heading, description, source, image: `https://images.unsplash.com/${img}?w=600&h=380&fit=crop&crop=center` }));

function ReadMore({ text }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 110;
  return (
    <p className="news-desc">{open || !long ? text : text.slice(0, 110).trimEnd() + '… '}
      {long && <button className="link-btn" onClick={() => setOpen(!open)}>{open ? ' Show less' : 'Read more'}</button>}</p>
  );
}

export default function News() {
  const [items, setItems] = useState([]); const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); setTimeout(() => { setItems(NEWS); setLoading(false); }, 500); };
  useEffect(load, []);
  if (loading) return <LoadingState title="Loading Latest News..." sub="Fetching crypto market updates" />;
  return (
    <div className="fade-in">
      <section className="hero-card">
        <div className="hero-ic"><Icon name="news" size={28} color="#fff" /></div>
        <div className="hero-txt"><h2>Crypto News</h2><p className="muted">Latest updates from the crypto world</p></div>
        <button className="icon-btn refresh" onClick={load} aria-label="Refresh news"><Icon name="refresh" size={20} color="var(--primary)" /></button>
      </section>
      <div className="news-grid">
        {items.map((n, i) => (
          <article key={i} className="news-card">
            <div className="news-img"><img src={n.image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} /><span className="src-chip">{n.source}</span></div>
            <div className="news-body"><h3>{n.heading}</h3><ReadMore text={n.description} /></div>
          </article>
        ))}
      </div>
    </div>
  );
}
