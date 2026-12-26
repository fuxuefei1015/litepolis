# Litepolis Wallet — Chrome Web Store Submission Kit

Use this ready-to-paste kit when uploading `litepolis-wallet-extension-v1.zip` (downloadable at `https://litepolis.com/v1/live/wallet-extension.zip`) to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

## 1. Store Listing Basics
- **Extension Name**: `Litepolis Wallet — Litecoin L1, Ordinals & LitVM L2`
- **Category**: `Productivity` (or `Tools`)
- **Homepage URL**: `https://litepolis.com`
- **Privacy Policy URL**: `https://litepolis.com/privacy`
- **Open-Source Repo**: `https://github.com/fuxuefei1015/litepolis`

## 2. Short Description (<= 132 chars)
> Non-custodial Litecoin & LitVM L2 wallet with ltc1p Taproot Ordinals Anti-Burn Shield, .ltc domains, and BIP-174 atomic PSBT swaps.

## 3. Detailed Description
Litepolis Wallet is an open-source, 100% non-custodial dual-chain wallet built for the Litecoin 2027 ecosystem:
- **Quad-Address Derivation from 1 BIP-39 Seed**: Native SegWit (`ltc1q`), Taproot Ordinals Vault (`ltc1p`), Legacy (`L...`), and LitVM Layer-2 (`0x...`, Chain ID 4441).
- **Native UTXO Anti-Burn Shield**: Automatically classifies spendable LTC vs inscription-bearing UTXOs so you never accidentally burn `.ltc` domains or LTC-20 inscriptions as mining fees.
- **`.ltc / .lite` Direct Transfers**: Send LTC by typing human-readable `.ltc` handles with live mainnet verification.
- **BIP-174 Atomic PSBT Signing**: Two-sided `SIGHASH_SINGLE | ANYONECANPAY` (`0x83`) maker & taker signing with zero custody.
- **Local Web Crypto Encryption**: PBKDF2 + AES-GCM encrypted vault stored strictly in `chrome.storage.local`; private keys never leave your device.

## 4. Permission Justifications (for Chrome Reviewer Form)
- **`storage`**: Stores the user's AES-GCM encrypted wallet vault, language preference, auto-lock timer, and connected dApp allowlist strictly on the user's device.
- **`activeTab`**: Allows the user to explicitly connect the wallet to the active dApp tab when they click "Connect Wallet".
- **`host_permissions` (`litepolis.com`, `litecoinspace.org`, `index.noshi.cc`, `rpc.testnet.liteforge.zeeve.net`, `api.coingecko.com`)**: Used solely to read public blockchain UTXOs, Ordinals/domain ownership, LTC spot prices, and broadcast user-signed transactions to Litecoin / LitVM RPC nodes.
- **Single Purpose Statement**: Manage non-custodial Litecoin Mainnet, Ordinals/LTC-20, and LitVM Layer-2 keys and sign blockchain transactions locally.
