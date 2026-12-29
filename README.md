# LITEPOLIS · Litecoin 2027 Super-Portal & Free MCP Server

[![Live Portal](https://img.shields.io/badge/Live-litepolis.com-0ea5e9?style=flat-square)](https://litepolis.com)
[![MCP Server](https://img.shields.io/badge/MCP-9%20Free%20Tools%20(Zero%20Key)-10b981?style=flat-square)](https://litepolis.com/.well-known/mcp.json)
[![Non-Custodial](https://img.shields.io/badge/Security-100%25%20Non--Custodial-6366f1?style=flat-square)](./SECURITY.md)
[![Dataset License](https://img.shields.io/badge/Datasets-CC%20BY%204.0-f59e0b?style=flat-square)](./datasets/litecoin-2027-pulse.md)

**LITEPOLIS (`v14.0`)** is the 100% non-custodial, zero-dependency command center built for the **Litecoin 2027 cycle** — unifying Block `#3,360,000` Halving #4 telemetry & cycle wind-vanes (`LTC/BTC`, Grayscale `LTCN` NAV, `LITS` basis), consensus-exact mainnet MWEB HogEx tracking (`~490K+ LTC`), PayFi global `.ltc` checkout & MWEB clean settlement routing, live Wall Street Spot ETF quotes, live DeFiLlama `cbLTC` yields, LitVM Layer-2 (`Chain ID 4441`) airdrop scoring, true 7-coin Scrypt merged-mining math, and a free 9-tool read-only MCP server for AI agents.

> **100% Non-Custodial Security Boundary**: LITEPOLIS never requests, generates, or touches seed phrases or private keys. Every diagnostic tool runs read-only on public addresses or connects to mainstream self-custody wallets (OKX, MetaMask, Rabby, Litescribe, UniSat).

---

## Core 2027 Live Workstations

| Module | Live URL | What It Does |
| :--- | :--- | :--- |
| **2027 Halving #4 Radar** | https://litepolis.com/halving | Live countdown to Block `#3,360,000` (`6.25 -> 3.125 LTC`, ~1.80% post-halving inflation), 3D block conveyor, real-time fees & one-click daily brief. |
| **LTC Yield & ETF Radar** | https://litepolis.com/earn | **Live DeFiLlama mainnet `cbLTC`/`LTC` pools** (Base Morpho Blue, Aerodrome, Beefy, Solana Raydium, BSC Venus) + **live Yahoo Finance quotes** for `NASDAQ: LTCC`, `NASDAQ: LITS`, `OTC: LTCN`. |
| **LitVM L2 & Airdrop Score** | https://litepolis.com/litvm | One-click LitVM (`Chain ID 4441`) RPC setup, official zkLTC faucet, **0-100 on-chain Airdrop Readiness Score (`S/A/B/C`)** & 6 core ecosystem apps. |
| **Scrypt 7-Coin Mining** | https://litepolis.com/mining | Live hashrate profitability & 2027 post-halving shutdown electricity rate calculator for Antminer L11 Pro / L9 / L7 & ElphaPex DG1+ across `LTC + DOGE + BELLS + PEP + LKY + DINGO`. |
| **10s Wallet Shield & Dual `.ltc`** | https://litepolis.com/shield | Read-only UTXO anti-burn audit protecting valuable `.ltc` names/inscriptions + **dual-standard `.ltc` resolver** checking both Ordinals First-is-First and Nexus Wallet / Polygon UNS (`0xA3f3...5d00`) to prevent mis-sends. |
| **PayFi Global `.ltc` Checkout** | https://litepolis.com/pay | Shareable non-custodial `.ltc` / `ltc1` invoice URLs (`/pay/<handle>`) with camera-scannable ISO-18004 QR codes & MWEB-to-clean-USDC intent settlement routing. |
| **Live MWEB HogEx & Whale Radar** | https://litepolis.com/mweb | Consensus-exact mainnet MWEB shielded supply (`~490K+ LTC`), block-by-block Peg-In/Peg-Out conservation audit, CEX risk oracle & live whale alerts. |
| **OBS Halving Live Widget** | https://litepolis.com/widget | Free live-ticking 2027 Halving overlay ready to embed in YouTube / X streams and blogs. |
| **UniScan & Ordinals Toolkit** | https://litepolis.com/uniscan | 27M+ Litecoin inscriptions, 689+ Runes, LTC-20 3-ruleset auditor, and non-custodial BIP-174 PSBT studio. |

---

## Free Streamable HTTP MCP Server (9 Tools · Zero API Key)

Connect Claude, Cursor, Windsurf, VS Code, or any MCP-compatible AI agent directly to `POST https://litepolis.com/mcp`:

```json
{
  "mcpServers": {
    "litepolis": {
      "url": "https://litepolis.com/mcp"
    }
  }
}
```

### Included Read-Only MCP Tools
1. `litecoin_halving_pulse` — Live LTC price, Block `#3,360,000` Halving #4 countdown, mempool & Base `cbLTC` supply.
2. `litecoin_live_yield_and_etf` — Live DeFiLlama mainnet `cbLTC`/`LTC` APY & TVL pools + Wall Street `LTCC`/`LITS`/`LTCN` quotes.
3. `litecoin_mining_profitability` — Live Scrypt hashrate & 7-coin merged-mining profitability before/after 2027 halving.
4. `litecoin_litvm_status` — Live LitVM LiteForge (`Chain ID 4441`) block height, gas, faucet & ecosystem apps.
5. `litecoin_mweb_audit` — Consensus-exact mainnet MWEB HogEx shielded supply, Peg-In/Peg-Out flow & CEX risk oracle.
6. `litecoin_cycle_and_whales` — Live `LTC/BTC` ratio, Grayscale `LTCN` NAV discount, `LITS` basis, 4-cycle halving clock & live whales.
7. `litecoin_payfi_checkout` — Non-custodial `.ltc` / LTC BIP-21 invoice builder & MWEB-to-clean-USDC settlement quotes.
8. `litecoin_resolve_ltc_name` — Dual-standard `.ltc` resolver (Ordinals First-is-First + Polygon UNS / Nexus Wallet).
9. `litecoin_portal_health` — Mainnet sync health and upstream telemetry status.

Discovery files: [/.well-known/mcp.json](https://litepolis.com/.well-known/mcp.json) · [/.well-known/agent.json](https://litepolis.com/.well-known/agent.json) · [/openapi.json](https://litepolis.com/openapi.json) · [/llms.txt](https://litepolis.com/llms.txt) · [/llms-full.txt](https://litepolis.com/llms-full.txt)

---

## Daily Automated Open Datasets (CC BY 4.0)

Updated daily via GitHub Actions (`.github/workflows/sync-live-telemetry.yml`):
- Markdown summary: [datasets/litecoin-2027-pulse.md](./datasets/litecoin-2027-pulse.md)
- Machine-readable JSON: [datasets/litecoin-2027-pulse.json](./datasets/litecoin-2027-pulse.json)

---

## Local Development (Python 3.9+, Zero Third-Party Dependencies)

```bash
python3 -B -m unittest discover -s tests -v
python3 -B -m litesight.demo_seed --db /tmp/litepolis-dev.sqlite3
python3 -B -m litesight.api --db /tmp/litepolis-dev.sqlite3 --port 8780
```

## Contact & Open Source

- Official Portal: https://litepolis.com
- Contact: `hello@litepolis.com`
- Security Policy: [SECURITY.md](./SECURITY.md)
