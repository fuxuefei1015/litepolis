# Litesight · Full-Stack Litecoin Intelligence, MWEB Explorer & On-Chain Asset Hub

**Litesight** is an open, deterministic, zero-black-box Litecoin data portal and developer API built for the **ETF + MWEB + LitVM Layer-2 + 2027 Halving** era.

**新一代莱特币全景数据门户与基础设施**：100% 开源可验证、零私钥接触（纯只读），打通主网 UTXO、MWEB 隐私池锁仓监控、2027 减半与华尔街 ETF 宏观数据、LitVM 二层生态以及链上原生数字资产（LTC-20、`.ltc`/`.lite`/`.lits` 首刻域名、纯数字俱乐部与防误烧体检）。

---

## Core Capabilities (五大核心板块)

1. **Mainnet & MWEB Privacy Shield (`litesight/wire.py`, `litesight/indexer.py`)**
   - Full binary Litecoin block & transaction verification (Legacy, SegWit BIP-141/144, MWEB HogEx LIP-0002/0003).
   - Pure-Python **BLAKE3-256** verification matching `BLAKE3(mweb::Header) == HogEx.vout[0][2:34]`.
   - Exact per-block MWEB shielded LTC supply (`HogEx.vout[0].value`), Peg-In / Peg-Out flows, and `>= 1,000 LTC` Whale Alerts.
2. **2027 Halving #4 & Institutional Macro Hub (`litesight/macro.py`)**
   - Exact consensus block subsidy & cumulative issuance curve toward **Block #3,360,000** (`6.25 → 3.125 LTC`), annual inflation drop, and curated US Spot ETF (`LTCC`) / Corporate Treasury (`Lite Strategy`) directory.
3. **LitVM Layer-2 & Cross-Chain Directory**
   - Tracks `LitVM` (`zkLTC`), Coinbase Base `cbLTC`, `Charms Protocol`, and ecosystem wallets.
4. **On-Chain Artifacts & Safe UTXO Analyzer (`litesight/artifacts.py`)**
   - Pluggable LTC-20 ruleset engine (`ord_metaprotocols`, `strict_v0116`, `noshi_compat`).
   - **First-is-First SNS Domain Registry** (`.ltc`, `.lite`, `.lits`, `.litemap`) with automatic satpoint ownership transfer & duplicate blocking.
   - **First-is-First Pure-Number Clubs** (`1D`–`6D`, sequential `12345`/`123456`, repeating `88888`, palindromes).
   - **Safe UTXO & Reclaimable Dust LTC Breakdown**: classifies every live UTXO of an address into `PLAIN_SPENDABLE`, `PROTECTED_ASSET` (burn-locked), or `RECLAIMABLE_DUST` (trapped LTC inside dead/duplicate inscriptions).
5. **Read-Only REST v1 API & Bilingual Dark Financial Terminal (`litesight/api.py`, `web/`)**
   - `GET /v1/overview`, `/v1/mweb`, `/v1/halving`, `/v1/ecosystem`, `/v1/artifacts`, `/v1/names?domain=888.ltc`, `/v1/address?q=<addr_or_domain>`.

---

## Quick Start (30-Second Live Showcase)

Requires **Python 3.11+** (zero third-party pip packages required):

```bash
# 1. Run full automated test suite
python3 -B -m unittest discover -s tests -v

# 2. Seed a cryptographically verified showcase database & launch the portal
python3 -B -m litesight.demo_seed --db /tmp/litesight-demo.sqlite3
python3 -B -m litesight.api --db /tmp/litesight-demo.sqlite3 --port 8780
```

Open `http://127.0.0.1:8780/` in your browser and click **`888.ltc`** or toggle **EN / 中文**.

---

## Production Mainnet Deployment (Ubuntu 24.04 + 1TB NVMe VPS)

See `deploy/setup-vps-readonly.sh` and `deploy/Caddyfile.example` for turnkey systemd + unpruned `litecoind` (`disablewallet=1`) + Caddy TLS deployment.
