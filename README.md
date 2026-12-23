# Litesight V1.0 · Full-Stack Litecoin Intelligence, MWEB Explorer & Safe UTXO Infrastructure

**Litesight** is an open, deterministic, zero-black-box Litecoin data portal, non-custodial PSBT safety engine, and developer API built for the **Spot ETF + MWEB + LitVM Layer-2 + 2027 Halving** era.

**新一代莱特币全景数据门户与非托管基础设施**：100% 开源可验证、纯只读零私钥接触，打通主网 L1 账本、MWEB 隐私池锁仓监控、2027 第四次减半与华尔街 ETF 宏观数据、LitVM 二层生态、链上原生数字资产（LTC-20、`.ltc`/`.lite`/`.lits` 首发域名、纯数字俱乐部）以及 BIP-174 非托管防误烧与废铭文垫底 LTC 安全提取工作台。

---

## Six Core Channels (六大核心板块)

1. **Mainnet Ledger, Whale Radar & Real Mainnet Archive (`litesight/wire.py`, `litesight/indexer.py`)**
   - Full binary Litecoin block & transaction verification (Scrypt PoW, Legacy, SegWit BIP-141/144, Taproot BIP-341, MWEB HogEx LIP-0002/0003).
   - Deep Block & Transaction Inspector + live verification of genuine 2023 Litecoin mainnet landmark blocks (`#2,465,226 LITE`, `#2,468,408 COIN`, `#2,469,030 MAIN`).
   - Real-time `>= 1,000 LTC` Whale Transfer & MWEB Shield Peg-In / Peg-Out Flow Radar.
2. **MWEB Privacy Shield Deep Analytics (`litesight/wire.py`, `litesight/indexer.py`)**
   - Pure-Python **BLAKE3-256** verification matching `BLAKE3(mweb::Header) == HogEx.vout[0][2:34]`.
   - Exact per-block MWEB shielded LTC supply trajectory & net Peg-In / Peg-Out flow visualizations.
3. **2027 Halving #4 & Wall Street Institutional Hub (`litesight/macro.py`)**
   - Exact consensus block subsidy & cumulative issuance curve toward **Block #3,360,000** (`6.25 → 3.125 LTC`), interactive block-height simulator, annual inflation drop, and curated US Spot ETF (`NASDAQ: LTCC`) / Corporate Treasury (`Lite Strategy`) directory.
4. **LitVM Layer-2 & Cross-Chain Liquidity Hub**
   - Tracks `LitVM` (`zkLTC`), Coinbase Base `cbLTC`, `Charms Protocol` programmable ZK UTXOs, and ecosystem wallets (`Nexus`, `Cake`, `Litescribe`).
5. **On-Chain Artifacts, First-is-First Checker & Non-Custodial BIP-174 PSBT Studio (`litesight/artifacts.py`, `litesight/psbt.py`)**
   - Pluggable LTC-20 ruleset engine (`ord_metaprotocols`, `strict_v0116`, `noshi_compat`).
   - **First-is-First SNS Domain & Pure-Number Registry** (`.ltc`, `.lite`, `.lits`, `1D`–`6D` Number Clubs) with instant availability/authenticity checker and duplicate blocking.
   - **Non-Custodial BIP-174 Unsigned PSBT Builder**:
     - *Dust LTC Reclaimer*: Sweeps trapped LTC from dead/duplicate/credited-mint UTXOs back to the owner while locking 100% of `PROTECTED_ASSET` UTXOs.
     - *Burn-Protected Safe Send*: Spends strictly `PLAIN_SPENDABLE` UTXOs (with `.ltc`/`.lite` recipient domain resolution).
6. **Developer Cloud & Read-Only REST `/v1/*` API (`litesight/api.py`, `web/`)**
   - Interactive live API playground + strict read-only security headers (`GET`-only, `CSP`, loopback-bound).
   - Endpoints: `/v1/overview`, `/v1/mweb`, `/v1/halving`, `/v1/ecosystem`, `/v1/artifacts`, `/v1/mainnet-archive`, `/v1/block`, `/v1/tx`, `/v1/names`, `/v1/check-artifact`, `/v1/address`, `/v1/psbt/reclaim`, `/v1/psbt/safe-send`.

---

## Quick Start (Live 28-Block Showcase)

Requires **Python 3.11+** (zero third-party pip packages required):

```bash
# 1. Run full automated test suite
python3 -B -m unittest discover -s tests -v

# 2. Seed a 28-block cryptographically verified showcase database & launch the portal
python3 -B -m litesight.demo_seed --db /tmp/litesight-showcase.sqlite3
python3 -B -m litesight.api --db /tmp/litesight-showcase.sqlite3 --port 8780
```

Open `http://127.0.0.1:8780/` in your browser to explore in **中文** or **English**.

---

## Production Mainnet Deployment (Ubuntu 24.04 + 1TB NVMe VPS)

See `deploy/setup-vps-readonly.sh` and `deploy/Caddyfile.example` for turnkey systemd + unpruned `litecoind` (`disablewallet=1`) + Caddy TLS deployment.
