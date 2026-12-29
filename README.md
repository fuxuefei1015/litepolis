# LITEPOLIS · Litecoin 2027 Super-Portal & Free 10-Tool MCP Server

[![Live Portal](https://img.shields.io/badge/Live-litepolis.com-0ea5e9?style=flat-square)](https://litepolis.com)
[![MCP Server](https://img.shields.io/badge/MCP-10%20Free%20Tools%20(Zero%20Key)-10b981?style=flat-square)](https://litepolis.com/mcp-hub)
[![Non-Custodial](https://img.shields.io/badge/Security-100%25%20Non--Custodial-6366f1?style=flat-square)](./SECURITY.md)
[![Dataset License](https://img.shields.io/badge/Datasets-CC%20BY%204.0-f59e0b?style=flat-square)](https://litepolis.com/datasets/pulse.json)

**LITEPOLIS (`v14.2`)** is the 100% non-custodial, zero-dependency command center built for the **Litecoin 2027 cycle** — unifying Block `#3,360,000` Halving #4 telemetry & cycle wind-vanes (`LTC/BTC`, Grayscale `LTCN` NAV, `LITS` basis), consensus-exact mainnet MWEB HogEx tracking (`~490K+ LTC`), PayFi global `.ltc` checkout & MWEB clean settlement routing, live Wall Street Spot ETF quotes, live DeFiLlama `cbLTC` yields, LitVM Layer-2 (`Chain ID 4441`) readiness scoring, true 7-coin Scrypt merged-mining math, 7 bilingual 2027 in-depth guides, 4 CC BY 4.0 live JSON datasets, and a free 10-tool read-only MCP server for AI agents.

> **100% Non-Custodial Security Boundary**: LITEPOLIS never requests, generates, or touches seed phrases or private keys. Every diagnostic tool runs read-only on public addresses or connects to mainstream self-custody wallets (OKX, MetaMask, Rabby, Litescribe, UniSat).

---

## Core 2027 Live Workstations (Bilingual `/` & `/zh`)

| Module | Live URL | What It Does |
| :--- | :--- | :--- |
| **2027 Halving #4 Radar** | https://litepolis.com/halving | Live countdown to Block `#3,360,000` (`6.25 -> 3.125 LTC`, ~1.80% post-halving inflation), 3 cycle wind-vanes, real-time fees & one-click daily brief. |
| **LTC Yield & ETF Radar** | https://litepolis.com/earn | **Live DeFiLlama mainnet `cbLTC`/`LTC` pools** (Base Morpho Blue, Aerodrome, Beefy, Solana Raydium, BSC Venus) + **live Yahoo Finance quotes** for `NASDAQ: LTCC`, `NASDAQ: LITS`, `OTC: LTCN`. |
| **LitVM L2 & Readiness Score** | https://litepolis.com/litvm | One-click LitVM (`Chain ID 4441`) RPC setup, official zkLTC faucet, **0-100 on-chain Readiness Score (`S/A/B/C`)** & 9 verified live ecosystem apps. |
| **Scrypt 7-Coin Mining** | https://litepolis.com/mining | Live CoinGecko 7-coin daily profitability, rig ROI payback days, 7-day pool block share & 2027 post-halving shutdown electricity calculator across `LTC + DOGE + BELLS + PEP + LKY + DINGO + JKC`. |
| **10s Wallet Shield & Dual `.ltc`** | https://litepolis.com/shield | Read-only UTXO anti-burn audit & multi-wallet bundle ledger + **dual-standard `.ltc` resolver** checking both Ordinals First-is-First and Nexus Wallet / Polygon UNS (`0xA3f3...5d00`) to prevent mis-sends. |
| **PayFi Global `.ltc` Checkout** | https://litepolis.com/pay | Shareable non-custodial `.ltc` / `ltc1` invoice URLs (`/pay/<handle>`) with camera-scannable ISO-18004 QR codes & MWEB-to-clean-USDC settlement routing. |
| **Live MWEB HogEx & Whale Radar** | https://litepolis.com/mweb | Consensus-exact mainnet MWEB shielded supply (`~490K+ LTC`), block-by-block Peg-In/Peg-Out conservation audit, CEX risk oracle & live whale alerts. |
| **2027 Research Guides** | https://litepolis.com/guides | 7 bilingual in-depth guides (Halving #4, 7-Coin Mining, MWEB Clean Settlement, Base `cbLTC` Yield, LitVM L2, Spot ETF & Dual `.ltc` Standards) with `.md` mirrors. |
| **1-Click AI & MCP Hub** | https://litepolis.com/mcp-hub | 1-click Cursor & VS Code MCP deep-link installer, `/llms-install.md`, 4 live CC BY 4.0 JSON datasets & embeddable live SVG badges. |

---

## Free Streamable HTTP MCP Server (10 Tools · Zero API Key)

Install in 1 click at https://litepolis.com/mcp-hub or connect Claude, Cursor, Windsurf, VS Code, or any MCP-compatible AI agent directly to `POST https://litepolis.com/mcp`:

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
4. `litecoin_litvm_status` — Live LitVM LiteForge (`Chain ID 4441`) block height, gas, faucet & 9 verified ecosystem apps.
5. `litecoin_mweb_audit` — Consensus-exact mainnet MWEB HogEx shielded supply, Peg-In/Peg-Out flow & CEX risk oracle.
6. `litecoin_cycle_and_whales` — Live `LTC/BTC` ratio, Grayscale `LTCN` NAV discount, `LITS` basis, 4-cycle halving clock & live whales.
7. `litecoin_payfi_checkout` — Non-custodial `.ltc` / LTC BIP-21 invoice builder & MWEB-to-clean-USDC settlement quotes.
8. `litecoin_wallet_audit` — Read-only Litecoin UTXO anti-burn wallet audit, multi-wallet bundle summary & 0x LitVM readiness score.
9. `litecoin_resolve_ltc_name` — Dual-standard `.ltc` resolver (Ordinals First-is-First + Polygon UNS / Nexus Wallet).
10. `litecoin_portal_health` — Mainnet sync health and upstream telemetry status.

Discovery files: [/mcp-hub](https://litepolis.com/mcp-hub) · [/llms-install.md](https://litepolis.com/llms-install.md) · [/.well-known/ai-catalog.json](https://litepolis.com/.well-known/ai-catalog.json) · [/.well-known/mcp.json](https://litepolis.com/.well-known/mcp.json) · [/.well-known/agent.json](https://litepolis.com/.well-known/agent.json) · [/openapi.json](https://litepolis.com/openapi.json) · [/llms.txt](https://litepolis.com/llms.txt) · [/llms-full.txt](https://litepolis.com/llms-full.txt)

---

## Live CC BY 4.0 Open Datasets & SVG Badges

- Live JSON feeds: [/datasets/pulse.json](https://litepolis.com/datasets/pulse.json) · [/datasets/mweb.json](https://litepolis.com/datasets/mweb.json) · [/datasets/mining.json](https://litepolis.com/datasets/mining.json) · [/datasets/yield.json](https://litepolis.com/datasets/yield.json)
- Live SVG badges: `https://litepolis.com/badge/halving.svg` · `https://litepolis.com/badge/mweb.svg`
- Daily GitHub snapshots: [datasets/litecoin-2027-pulse.md](./datasets/litecoin-2027-pulse.md) · [datasets/litecoin-2027-pulse.json](./datasets/litecoin-2027-pulse.json)

---

## Local Development (Python 3.9+, Zero Third-Party Dependencies)

```bash
python3 -B -m unittest discover -s tests -v
python3 -B -m litesight.demo_seed --db /tmp/litepolis-dev.sqlite3
python3 -B -m litesight.api --db /tmp/litepolis-dev.sqlite3 --port 8780
```

## Contact & Open Source

- Official Portal: https://litepolis.com (Chinese: https://litepolis.com/zh)
- Contact: `hello@litepolis.com`
- Security Policy: [SECURITY.md](./SECURITY.md)
