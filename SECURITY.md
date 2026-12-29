# Security Policy — LITEPOLIS

## Non-Custodial Architecture Guarantee

LITEPOLIS (`https://litepolis.com`) is strictly **100% non-custodial and read-only**:

- We **never** generate, request, transmit, or store user seed phrases or private keys on any server or web page.
- All wallet diagnostics (`/shield`, `/litvm`) work completely read-only using public addresses (`ltc1...`, `L...`, `M...`, `0x...`) or `.ltc` names.
- All transaction signing uses standard user-controlled external wallets (OKX Wallet, MetaMask, Rabby, Litescribe, UniSat) and standard BIP-174 PSBTs.
- Dual-standard `.ltc` checks explicitly surface both Litecoin Ordinals First-is-First records and Unstoppable Domains (Polygon UNS / Nexus Wallet) records to prevent cross-standard mis-sends.

## Reporting a Vulnerability

If you discover a security vulnerability, XSS vector, SSRF risk, or data integrity issue in LITEPOLIS:

- Email: `hello@litepolis.com`
- Please include reproduction steps and affected URLs/endpoints.
- We acknowledge reports within 24 hours and credit responsible disclosures (with your permission).
