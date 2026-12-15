# Superteam submission pack — SolScan Score

Listing: https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data

## Link to submission
https://exelmiaw.github.io/solscan-score/

## Tweet Link (optional)
https://x.com/LJiwoox/status/2132644737958232480

## Public GitHub repository
https://github.com/Exelmiaw/solscan-score

## Demo video (up to 3 minutes)
https://x.com/LJiwoox/status/2132644737958232480 (75s, 1920x1080 Claude Remotion video posted on X 14 Dec 2026)

## Project name and one-line pitch
SolScan Score — Paste any Solana mint and get a 0–100 liquidity-health score, plain-English red flags, and a shareable card, powered by CoinGecko data. CoinGecko tells you the price; we tell you if you should trust it.

## What role does the CoinGecko API play?
CoinGecko is the core data source, not decoration. For a pasted Solana mint, the app calls GET https://api.coingecko.com/api/v3/coins/solana/contract/{mint}?sparkline=true and uses name, symbol, current price, 24h change, market cap, FDV, 24h total volume, and the 7-day sparkline. Those fields drive the 0–100 score (liquidity, volume/market-cap ratio, low dilution, stability, market size), the red-flag list, the chart, and the downloadable share card. Attribution ("Data provided by CoinGecko" / "Data by CoinGecko") is shown in the header, on the share card, and in the footer. The browser demo uses the keyless endpoint with sample-data fallback so it never breaks on rate limits; the README documents the production setup where a free CoinGecko Demo key is read server-side from COINGECKO_API_KEY and sent as the x-cg-demo-api-key header, so the key never reaches the browser or the repo.

## How does the project use Solana?
The product is Solana-native end to end: the input is a Solana mint address, lookup is by Solana contract address on CoinGecko, the built-in samples are Solana tokens (USDC, SOL, BONK, plus a risky sample), and every result links to Solscan (solscan.io/token/{mint}) so users verify the token on-chain before acting. It targets Solana's long tail, where thousands of tokens are too small for manual multi-tab checks and a one-number health score with red flags is most useful.

## Team members' X handles
@LJiwoox

## Feedback on the CoinGecko API (optional)
The contract-address lookup for Solana (coins/solana/contract/{mint}) made this build fast: one call returns price, market cap, FDV, volume, and sparkline together. Two wishes: clearer rate-limit headers on the keyless/demo tiers so apps can show honest status instead of guessing, and holder/liquidity fields for Solana tokens would let health scores go deeper without a second data source.

## Anything else (optional)
Liquid-glass UI with rich-black dark mode, soft light mode toggle (persisted), and mobile-responsive layout. Static app, no build step, works offline with sample data if the API is rate-limited. Score breakdown is fully visible, no black box. Not financial advice; market-data health only, always verify contract, holders, and liquidity on-chain. Sample output: USDC scores HEALTHY in the 86-98/100 range depending on live CoinGecko volume at check time (86/100 in the demo video snapshot, 95/100 on bundled sample data, 98/100 on a later live check), and the risky sample scores 20/100 HIGH RISK with five red flags. Screenshots are in the repo and the demo video is posted on X.
