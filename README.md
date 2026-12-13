# SolScan Score

**One-line pitch:** Paste any Solana mint and get a 0–100 liquidity-health score, red flags, and a shareable card — powered by CoinGecko data.

Built for the Superteam Earn **Long Tail: Analytics, Data & Media with CoinGecko Data** hackathon.

## Run it

Static app, no build step:

```bash
cd coingecko-longtail
python3 -m http.server 8000
# open http://localhost:8000
```

Or open `index.html` directly. Sample tokens (USDC, SOL, BONK, Risky sample) work even if the API is rate-limited.

## API key

Copy `.env.example` to `.env` and set `COINGECKO_API_KEY` to a free CoinGecko Demo key. **Never commit a real key.** The browser demo uses CoinGecko's keyless endpoint with sample-data fallback; for production, proxy requests through a small server that reads `COINGECKO_API_KEY` from the environment and sends it as the `x-cg-demo-api-key` header, so the key never reaches the browser.

## How CoinGecko API is used

CoinGecko is the core data source. For a pasted Solana mint, the app calls:

```
GET https://api.coingecko.com/api/v3/coins/solana/contract/{mint}?sparkline=true
```

From the response it uses name, symbol, current price, 24h change, market cap, FDV, 24h total volume, and the 7-day sparkline. Those fields drive the score, red flags, chart, and share card. Attribution ("Data provided by CoinGecko") is shown in the header, on the share card, and in the footer.

## How Solana is used

The product is Solana-native: input is a Solana mint address, lookup is by Solana contract address on CoinGecko, samples are Solana tokens (USDC, SOL, BONK), and every result links to Solscan (`solscan.io/token/{mint}`) so users can verify the token on-chain before acting. It targets the long tail of Solana tokens where a quick health check matters most.

## Scoring

0–100 from five visible components: liquidity (24h volume), volume/market-cap ratio, low dilution (FDV vs market cap), stability (24h move), and market size. Red flags fire on thin volume, high dilution, extreme moves, and micro market caps. The breakdown is shown on the card — no black box.

## Screenshots

See `screenshots/` (home, healthy result, risky result, share card).

## Disclaimer

Not financial advice. Market-data health only; always verify contract, holders, and liquidity on-chain.

## Design & logos
Liquid-glass UI: backdrop blur + saturation, stronger-blur edge ring for refraction, specular highlights and inset rim light over a saturated scene. Coin logos come from the CoinGecko API `image` field for live lookups; bundled sample logos (USDC, SOL from cryptologos.cc, BONK from CoinGecko) are local fallbacks in `assets/`.
