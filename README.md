# Crypto Tracker Web (React + Vite)

Web version of the Flutter "Crypto Tracker" app: same colors, screens and features.

## Run
```
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in /dist
```

## Features (same as the Flutter app)
- Splash -> Login / Register (password strength meter + rules, forgot password dialog)
- Home with side drawer, tabs: Markets / Favorites / News
- Markets: animated Market Overview chart, Total Coins / Top Gainer / Top Loser cards, mini charts on every coin, USD / INR / PKR selector, Switch API (CoinGecko / Coinbase / Hybrid with price difference), refresh
- Coin details: 1D / 7D / 28D / 90D interactive area chart with tooltip, price in 3 currencies, market cap, rank, 24h low/high, supply, ATH/ATL, favorite heart
- Favorites: sort by name/price/change, list and grid view
- News with Read more / Show less
- Settings: Light / Dark / System theme, default currency, auto refresh + interval, change password, export data (JSON), privacy and terms
- About (developers, features, technologies) and Help & Support

## Notes
- Data: CoinGecko + Coinbase public APIs. If they are blocked or rate limited, offline sample data is shown with a notice.
- Accounts are stored in the browser (localStorage, password hashed with SHA-256). The Flutter app used Firebase Auth; to use Firebase here, replace the functions in `src/context/AuthContext.jsx` with Firebase Web SDK calls.
- Deploy: Vercel / Netlify work out of the box (`vercel.json` and `public/_redirects` included).
