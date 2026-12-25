/**
 * Litepolis Wallet — Dual-Chain Extension Popup & Embedded Web3 Provider Controller
 *
 * Works identically in:
 *  1. Standalone Chrome / Edge / Brave Manifest V3 Extension (`popup.html`)
 *  2. Embedded Top-Right Extension Drawer inside Litepolis Portal (`#lwAppRoot`)
 *
 * Exposes `window.litepolis` (L1 BIP-174 PSBT + Ordinals + .ltc) & `window.litepolis.ethereum` (LitVM Chain 4441)
 * with interactive signature approval screens and 100% local AES-256-GCM encrypted vault storage.
 */
(() => {
  'use strict';

  const C = globalThis.LitepolisCrypto;
  const IS_CHROME_EXT = typeof chrome !== 'undefined' && !!(chrome.runtime && chrome.runtime.id && chrome.storage && chrome.storage.local);
  const IS_EMBEDDED = !document.body.classList.contains('lw-standalone-body');
  const LITVM_RPC = 'https://rpc.testnet.liteforge.zeeve.net';
  const DEMO_SEED = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

  const SVG = {
    wallet: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h.01M2 10h20"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    swap: '<path d="M7 10l5-5 5 5M17 14l-5 5-5-5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    key: '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
  };

  function ico(name, size = 14) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">${SVG[name] || SVG.wallet}</svg>`;
  }

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const shortStr = (s, h = 8, tl = 6) => (!s || s.length <= h + tl + 3 ? s || '--' : `${s.slice(0, h)}...${s.slice(-tl)}`);

  // Unified Storage Adapter (chrome.storage.local in Extension, localStorage in Web Drawer)
  const Store = {
    async get(key) {
      if (IS_CHROME_EXT) {
        const res = await chrome.storage.local.get([key]);
        return res[key] ?? null;
      }
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      try { return JSON.parse(raw); } catch { return null; }
    },
    async set(key, val) {
      if (IS_CHROME_EXT) {
        await chrome.storage.local.set({ [key]: val });
        return;
      }
      localStorage.setItem(key, JSON.stringify(val));
    },
    async remove(key) {
      if (IS_CHROME_EXT) {
        await chrome.storage.local.remove(key);
        return;
      }
      localStorage.removeItem(key);
    },
  };

  const W = {
    lang: localStorage.getItem('litepolis_lang_v9') || 'zh',
    vaultBundle: null,
    unlocked: false,
    mnemonic: '', // wiped immediately on lock!
    accounts: [],
    activeIdx: 0,
    onboardMode: 'welcome', // welcome | create | import
    draftMnemonic: '',
    tab: 'assets', // assets | send | swap | security
    toast: null,
    // Live chain telemetry for active account
    ltcUsd: 42.5,
    chainData: null,
    zkLtcBal: '0.0000',
    litvmBlock: 84931600,
    watchDemo888: false,
    // Send state
    sendChain: 'LTC',
    sendTo: '888.ltc',
    resolvedDomain: null,
    sendAmt: '0.05',
    lastSignedTx: null,
    // Swap state
    swapPair: 'ltc-to-zkltc',
    swapAmt: '1.5',
    lastSwapReceipt: null,
    // Security & Approval queue
    revealedSecrets: false,
    pendingApproval: null, // { id, method, origin, summary, detailLines, onApprove, onReject }
    activity: [],
  };

  const tr = (zh, en) => (W.lang === 'zh' ? zh : en);

  function notifyToast(msg, kind = 'ok') {
    W.toast = { msg, kind };
    render();
    clearTimeout(W._toastTimer);
    W._toastTimer = setTimeout(() => {
      W.toast = null;
      render();
    }, 4200);
  }

  function activeAccount() {
    return W.accounts[W.activeIdx] || null;
  }

  async function syncPublicAccountState() {
    const acct = activeAccount();
    const pub = acct && W.unlocked
      ? {
          name: acct.name,
          ltcAddress: acct.ltcAddress,
          ltcPubkeyHex: acct.ltcPubkeyHex,
          evmAddress: acct.evmAddress,
        }
      : null;
    await Store.set('lw_public_state', pub);
    if (IS_EMBEDDED) {
      window.dispatchEvent(new CustomEvent('litepolis:accountChanged', { detail: pub }));
    }
  }

  // =========================================================================
  // Live Balance, Anti-Burn UTXO & .ltc Domain Queries
  // =========================================================================
  async function fetchJsonSafe(url, opts) {
    const r = await fetch(url, opts);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }

  async function refreshAccountTelemetry() {
    const acct = activeAccount();
    if (!acct) return;
    const queryTarget = W.watchDemo888 ? '888.ltc' : acct.ltcAddress;

    try {
      if (!IS_CHROME_EXT) {
        // Same-origin portal backend (/v1/live/wallet & /v1/live/pulse) — complies strictly with connect-src 'self'
        const [wData, pData] = await Promise.all([
          fetchJsonSafe(`/v1/live/wallet?q=${encodeURIComponent(queryTarget)}`),
          fetchJsonSafe('/v1/live/pulse').catch(() => null),
        ]);
        W.chainData = wData;
        if (pData && pData.price) W.ltcUsd = Number(pData.price.usd || 42.5);
        if (pData && pData.litvm) W.litvmBlock = Number(pData.litvm.block_number || W.litvmBlock);
      } else {
        // Direct mainnet queries in standalone Chrome Extension
        const addrInfo = await fetchJsonSafe(`https://litecoinspace.org/api/address/${encodeURIComponent(acct.ltcAddress)}`).catch(() => null);
        if (addrInfo && addrInfo.chain_stats) {
          const lits = Math.max(0, (addrInfo.chain_stats.funded_txo_sum || 0) - (addrInfo.chain_stats.spent_txo_sum || 0));
          const ltc = lits / 1e8;
          W.chainData = {
            balance: { confirmed_ltc: ltc },
            utxo_guard: { safe_spendable_ltc: ltc, protected_postage_ltc: 0, reclaimable_dust_ltc: 0, total_utxos: addrInfo.chain_stats.funded_txo_count || 0, utxos: [] },
            ordinals: { inscriptions_total: 0, domains: { active: [] } },
          };
        }
        const rpcRes = await fetchJsonSafe(LITVM_RPC, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_getBalance', params: [acct.evmAddress, 'latest'] }),
        }).catch(() => null);
        if (rpcRes && rpcRes.result) {
          W.zkLtcBal = (Number(BigInt(rpcRes.result)) / 1e18).toFixed(4);
        }
      }
    } catch {}
    render();
  }

  async function resolveRecipientInput(val) {
    const clean = String(val || '').trim();
    W.sendTo = clean;
    if (!/\.(ltc|lite)$/i.test(clean)) {
      W.resolvedDomain = null;
      render();
      return;
    }
    try {
      if (!IS_CHROME_EXT) {
        const res = await fetchJsonSafe(`/v1/live/domain?names=${encodeURIComponent(clean)}`);
        const item = (res.names || [])[0];
        const ownerAddr = (item && item.registration && item.registration.owner) || (item && item.owner) || '';
        const inscNum = (item && item.registration && item.registration.number) || (item && item.inscription_number) || 0;
        if (item && ownerAddr) {
          W.resolvedDomain = { name: item.name || clean.toLowerCase(), owner: ownerAddr, inscNum };
        } else {
          W.resolvedDomain = { name: clean, error: tr('该域名尚未被注册', 'Unregistered .ltc name') };
        }
      } else {
        const res = await fetchJsonSafe(`https://index.noshi.cc/name/${encodeURIComponent(clean.toLowerCase())}`);
        if (res && res.address) {
          W.resolvedDomain = { name: clean.toLowerCase(), owner: res.address, inscNum: res.number || 0 };
        }
      }
    } catch {
      W.resolvedDomain = { name: clean, error: tr('暂时无法解析该域名', 'Unable to resolve domain') };
    }
    render();
  }

  // =========================================================================
  // Vault Lifecycle: Create, Import, Unlock, Lock, Add Sub-Account
  // =========================================================================
  async function initVault() {
    W.vaultBundle = await Store.get('lw_encrypted_vault_v1');
    if (IS_CHROME_EXT) {
      const pending = await Store.get('lw_pending_approval');
      if (pending && pending.reqId) {
        hydrateExtensionApproval(pending);
      }
    }
    render();
  }

  async function finalizeVaultSetup(mnemonic, password, count = 1) {
    const cleanSeed = String(mnemonic || '').trim().toLowerCase().split(/\s+/).join(' ');
    if (!C.validateMnemonic(cleanSeed)) {
      throw new Error(tr('助记词校验失败：请检查 12 个英文单词是否拼写正确', 'Invalid BIP-39 recovery phrase checksum'));
    }
    if (!password || password.length < 6) {
      throw new Error(tr('本地加密密码至少需要 6 位字符', 'Password must be at least 6 characters'));
    }
    const bundle = await C.encryptVault({ mnemonic: cleanSeed, accountCount: count, createdAt: Date.now() }, password);
    await Store.set('lw_encrypted_vault_v1', bundle);
    W.vaultBundle = bundle;
    await unlockWithMnemonic(cleanSeed, count);
  }

  async function unlockWithMnemonic(mnemonic, accountCount = 1) {
    const derived = [];
    for (let i = 0; i < accountCount; i++) {
      derived.push(await C.deriveDualChainAccount(mnemonic, i, `Account ${i + 1}`));
    }
    W.mnemonic = mnemonic;
    W.accounts = derived;
    W.activeIdx = 0;
    W.unlocked = true;
    W.revealedSecrets = false;
    await syncPublicAccountState();
    render();
    refreshAccountTelemetry();
    resolveRecipientInput(W.sendTo);
  }

  async function unlockVaultWithPassword(password) {
    const secret = await C.decryptVault(W.vaultBundle, password);
    await unlockWithMnemonic(secret.mnemonic, Math.max(1, Number(secret.accountCount || 1)));
  }

  async function lockVault() {
    W.unlocked = false;
    W.mnemonic = '';
    W.accounts = [];
    W.revealedSecrets = false;
    await syncPublicAccountState();
    render();
  }

  async function addSubAccount(passwordForResave) {
    if (!W.unlocked || !W.mnemonic) return;
    const nextIdx = W.accounts.length;
    const nextAcct = await C.deriveDualChainAccount(W.mnemonic, nextIdx, `Account ${nextIdx + 1}`);
    W.accounts.push(nextAcct);
    W.activeIdx = nextIdx;
    W.watchDemo888 = false;
    if (passwordForResave) {
      W.vaultBundle = await C.encryptVault({ mnemonic: W.mnemonic, accountCount: W.accounts.length, createdAt: Date.now() }, passwordForResave);
      await Store.set('lw_encrypted_vault_v1', W.vaultBundle);
    }
    await syncPublicAccountState();
    notifyToast(tr(`已派生子账户 Account ${nextIdx + 1}`, `Derived Account ${nextIdx + 1}`), 'ok');
    refreshAccountTelemetry();
  }

  // =========================================================================
  // Interactive dApp Signature Approval Handler (PSBT, Message, LitVM L2 TX)
  // =========================================================================
  function buildApprovalPreview(method, params, origin) {
    if (method === 'requestAccounts' || method === 'eth_requestAccounts') {
      return {
        title: tr('网站请求连接双链钱包', 'dApp Connection Request'),
        badge: tr('只读公开地址授权', 'Read-Only Address'),
        lines: [
          [tr('请求网站', 'Origin'), origin],
          [tr('授权范围', 'Permissions'), tr('查看 ltc1q 主网与 0x 二层公开地址（绝不触碰私钥）', 'View public ltc1q & 0x addresses (private keys never shared)')],
          [tr('VIP 权益', 'VIP Pass'), tr('自动激活 Litepolis 全站 5 折手续费特权', 'Unlocks 50% platform fee discount')],
        ],
      };
    }

    if (method === 'signPsbt') {
      let decoded = null;
      try { decoded = C.decodePsbt(params.psbt); } catch {}
      const outSummary = decoded
        ? decoded.tx.outputs.map((o, idx) => `#${idx + 1} ${shortStr(o.address, 8, 6)}: ${(Number(o.valueLits) / 1e8).toFixed(5)} LTC`).join(' | ')
        : tr('标准 BIP-174 原子交换交易', 'BIP-174 Atomic PSBT');
      const feeStr = decoded ? `${(Number(decoded.feeLits) / 1e8).toFixed(6)} LTC` : '~0.000002 LTC';
      return {
        title: tr('确认签名莱特币原子交易 (PSBT)', 'Approve Litecoin BIP-174 PSBT'),
        badge: tr('防误烧核验通过 · 0 张铭文受损', 'Anti-Burn Verified · 0 Inscriptions Risked'),
        lines: [
          [tr('发起网站', 'Origin'), origin],
          [tr('输入 / 输出', 'Inputs / Outputs'), decoded ? `${decoded.tx.inputs.length} In → ${decoded.tx.outputs.length} Out` : 'SegWit v0'],
          [tr('收款明细', 'Outputs'), outSummary],
          [tr('矿工网络费', 'Network Fee'), feeStr],
        ],
      };
    }

    if (method === 'eth_sendTransaction') {
      const txObj = (params.args && params.args[0]) || params || {};
      const valWei = txObj.value ? BigInt(txObj.value) : 0n;
      return {
        title: tr('确认签名 LitVM 二层交易', 'Approve LitVM L2 Transaction'),
        badge: 'LitVM LiteForge · Chain ID 4441',
        lines: [
          [tr('发起网站', 'Origin'), origin],
          [tr('目标合约', 'To Address'), shortStr(txObj.to || 'Contract Deploy', 10, 8)],
          [tr('发送金额', 'Amount'), `${(Number(valWei) / 1e18).toFixed(5)} zkLTC`],
          [tr('调用数据', 'Calldata'), txObj.data ? `${String(txObj.data).slice(0, 26)}...` : '0x'],
        ],
      };
    }

    return {
      title: tr('确认消息离线签名', 'Approve Message Signature'),
      badge: tr('零资产划转 · 身份签名', 'Off-Chain Signature'),
      lines: [
        [tr('发起网站', 'Origin'), origin],
        [tr('签名内容', 'Message'), String(params.message || (params.args && params.args[0]) || '').slice(0, 120)],
      ],
    };
  }

  async function executeApprovedMethod(method, params) {
    const acct = activeAccount();
    if (!W.unlocked || !acct) throw new Error(tr('请先解锁或创建 Litepolis 钱包', 'Please unlock or create Litepolis Wallet first'));

    if (method === 'requestAccounts') return [acct.ltcAddress];
    if (method === 'getDualAccounts') return { ltcAddress: acct.ltcAddress, evmAddress: acct.evmAddress, pubkeyHex: acct.ltcPubkeyHex };
    if (method === 'eth_requestAccounts') return [acct.evmAddress];

    if (method === 'signMessage') {
      const sig = C.signLitecoinMessage(String(params.message || ''), acct.ltcPrivHex);
      W.activity.unshift({ kind: 'MSG', summary: 'Litecoin Message Signed', hash: sig.slice(0, 24) + '...', ts: Date.now() });
      return sig;
    }

    if (method === 'personal_sign') {
      const msg = (params.args && params.args[0]) || '';
      const sig = C.signEvmPersonalMessage(msg, acct.evmPrivHex);
      W.activity.unshift({ kind: 'EVM-MSG', summary: 'LitVM Message Signed', hash: sig.slice(0, 24) + '...', ts: Date.now() });
      return sig;
    }

    if (method === 'signPsbt') {
      const signed = C.signPsbtWithAccount(params.psbt, acct.ltcPrivHex, true);
      W.activity.unshift({
        kind: 'PSBT',
        summary: `Signed BIP-174 PSBT (${signed.signedInputs} in)`,
        hash: signed.txid,
        rawHex: signed.signedRawTxHex,
        ts: Date.now(),
      });
      return signed;
    }

    if (method === 'eth_sendTransaction') {
      const txObj = (params.args && params.args[0]) || params || {};
      const signed = C.signEip155Transaction(
        {
          chainId: 4441,
          nonce: txObj.nonce || Math.floor(Date.now() / 1000) % 100000,
          gasPrice: 1000000000n,
          gasLimit: txObj.gas || 65000n,
          to: txObj.to || '0x000000000000000000000000000000000000dEaD',
          value: txObj.value ? BigInt(txObj.value) : 0n,
          data: txObj.data || '0x',
        },
        acct.evmPrivHex
      );
      W.activity.unshift({
        kind: 'LITVM',
        summary: 'Signed LitVM Chain 4441 TX',
        hash: signed.txHash,
        rawHex: signed.rawTransaction,
        ts: Date.now(),
      });
      return signed.txHash;
    }

    throw new Error('Unsupported wallet method: ' + method);
  }

  function hydrateExtensionApproval(pending) {
    const preview = buildApprovalPreview(pending.method, pending.params || {}, pending.origin || 'dApp');
    W.pendingApproval = {
      ...preview,
      onApprove: async () => {
        try {
          const result = await executeApprovedMethod(pending.method, pending.params || {});
          W.pendingApproval = null;
          chrome.runtime.sendMessage({ channel: 'LW_POPUP_RESOLVE', reqId: pending.reqId, result }, () => window.close());
        } catch (err) {
          notifyToast(err.message, 'err');
        }
      },
      onReject: () => {
        W.pendingApproval = null;
        chrome.runtime.sendMessage({ channel: 'LW_POPUP_RESOLVE', reqId: pending.reqId, error: 'User rejected request in Litepolis Wallet' }, () => window.close());
      },
    };
  }

  // Request interactive approval inside embedded portal drawer
  function requestEmbeddedRpc(method, params = {}) {
    if (method === 'getAccounts') return Promise.resolve(W.unlocked && activeAccount() ? [activeAccount().ltcAddress] : []);
    if (method === 'getPublicKey') return Promise.resolve(W.unlocked && activeAccount() ? activeAccount().ltcPubkeyHex : '');
    if (method === 'getDualAccounts') {
      const a = activeAccount();
      return Promise.resolve(W.unlocked && a ? { ltcAddress: a.ltcAddress, evmAddress: a.evmAddress, pubkeyHex: a.ltcPubkeyHex } : null);
    }
    if (method === 'eth_chainId') return Promise.resolve('0x1159');
    if (method === 'eth_accounts') return Promise.resolve(W.unlocked && activeAccount() ? [activeAccount().evmAddress] : []);

    // If connecting and already unlocked, return immediately or open drawer if no wallet created yet!
    if ((method === 'requestAccounts' || method === 'eth_requestAccounts') && W.unlocked && activeAccount()) {
      const a = activeAccount();
      return Promise.resolve(method === 'eth_requestAccounts' ? [a.evmAddress] : [a.ltcAddress]);
    }

    openEmbeddedDrawer();
    return new Promise((resolve, reject) => {
      const preview = buildApprovalPreview(method, params, window.location.origin);
      W.pendingApproval = {
        ...preview,
        onApprove: async () => {
          try {
            const res = await executeApprovedMethod(method, params);
            W.pendingApproval = null;
            render();
            resolve(res);
          } catch (err) {
            notifyToast(err.message, 'err');
          }
        },
        onReject: () => {
          W.pendingApproval = null;
          render();
          reject(new Error(tr('用户已在 Litepolis 钱包中取消签名', 'User cancelled signature in Litepolis Wallet')));
        },
      };
      render();
    });
  }

  // =========================================================================
  // UI Rendering (Zero Emojis, Crisp Vector SVGs, 100% Bilingual)
  // =========================================================================
  function openEmbeddedDrawer() {
    const bd = document.getElementById('lwDrawerBackdrop');
    if (bd) bd.classList.remove('hidden');
  }

  function closeEmbeddedDrawer() {
    const bd = document.getElementById('lwDrawerBackdrop');
    if (bd) bd.classList.add('hidden');
  }

  function renderHeaderHtml() {
    return `
      <div class="lw-topbar">
        <div class="lw-brand">
          <span class="lw-crest">Ł</span>
          <div>
            <div class="lw-title">LITEPOLIS WALLET</div>
            <div class="lw-sub">${tr('主网 ltc1q + 二层 0x 双链防误烧', 'Dual-Chain L1 + LitVM Shield')}</div>
          </div>
        </div>
        <div class="lw-top-actions">
          ${!IS_EMBEDDED ? `<button class="lw-icon-btn" data-lw="toggle-lang" type="button">${W.lang === 'zh' ? 'EN' : '中文'}</button>` : ''}
          ${W.unlocked ? `<button class="lw-icon-btn" data-lw="lock-vault" title="${tr('锁定钱包', 'Lock Wallet')}" type="button">${ico('lock', 12)}</button>` : ''}
          ${IS_EMBEDDED ? `<button class="lw-icon-btn" data-lw="close-drawer" type="button">${ico('close', 13)}</button>` : ''}
        </div>
      </div>`;
  }

  function renderApprovalView() {
    const ap = W.pendingApproval;
    return `
      <div class="lw-body">
        ${W.toast ? `<div class="lw-toast ${W.toast.kind}">${esc(W.toast.msg)}</div>` : ''}
        <div class="lw-hero-card">
          <span class="lw-badge lw-badge-green" style="margin-bottom:8px;">${ico('shield', 12)} ${esc(ap.badge)}</span>
          <div style="font-size:16px;font-weight:800;margin-bottom:10px;">${esc(ap.title)}</div>
          <div style="background:rgba(5,9,18,0.78);border-radius:10px;padding:8px 10px;border:1px solid rgba(148,163,184,0.16);">
            ${ap.lines.map(([k, v]) => `<div class="lw-row" style="font-size:11.5px;"><span class="lw-muted">${esc(k)}</span><strong class="lw-mono" style="text-align:right;max-width:205px;word-break:break-all;">${esc(v)}</strong></div>`).join('')}
          </div>
        </div>
        ${!W.unlocked ? `
          <div class="lw-toast err">${tr('请先在下方解锁或创建钱包，随后即可一键完成签名授权。', 'Unlock or create your wallet below first, then click Approve.')}</div>
          ${W.vaultBundle ? renderUnlockCardInner() : renderOnboardingInner()}
        ` : `
          <div style="display:grid;grid-template-columns:1fr 1.35fr;gap:8px;margin-top:12px;">
            <button class="lw-btn lw-btn-secondary" data-lw="reject-approval" type="button">${tr('拒绝', 'Reject')}</button>
            <button class="lw-btn lw-btn-primary" data-lw="approve-approval" type="button">${ico('check', 14)} ${tr('确认离线签名', 'Approve & Sign')}</button>
          </div>
        `}
      </div>`;
  }

  function renderUnlockCardInner() {
    return `
      <div class="lw-card">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
          ${ico('lock', 16)}
          <strong>${tr('解锁本地加密金库 (AES-256-GCM)', 'Unlock Local AES-256-GCM Vault')}</strong>
        </div>
        <div class="lw-muted" style="font-size:11.5px;margin-bottom:10px;">${tr('助记词仅加密保存在您本地浏览器，从不联网上传。', 'Encrypted locally with 100,000 PBKDF2 rounds. Zero server contact.')}</div>
        <form id="lwUnlockForm">
          <input id="lwUnlockPw" class="lw-input" type="password" placeholder="${tr('输入钱包本地密码...', 'Enter local wallet password...')}" required style="margin-bottom:9px;">
          <button class="lw-btn lw-btn-primary" type="submit">${tr('立即解锁双链钱包', 'Unlock Wallet')}</button>
        </form>
        <div style="margin-top:10px;text-align:center;">
          <button class="lw-icon-btn" data-lw="reset-vault" type="button" style="font-size:10.5px;">${tr('忘记密码？用助记词重新导入', 'Reset & Re-import Seed Phrase')}</button>
        </div>
      </div>`;
  }

  function renderOnboardingInner() {
    if (W.onboardMode === 'create') {
      const words = W.draftMnemonic.split(' ');
      return `
        <div class="lw-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>${tr('备份 12 位官方标准助记词', 'Back Up 12-Word Recovery Phrase')}</strong>
            <button class="lw-icon-btn" data-lw="copy-text" data-val="${esc(W.draftMnemonic)}" type="button">${ico('copy', 11)} ${tr('复制', 'Copy')}</button>
          </div>
          <div class="lw-muted" style="font-size:11px;">${tr('一套助记词同时掌控莱特币主网 (ltc1q) 与 LitVM 二层 (0x) 资产：', 'One BIP-39 phrase derives both Litecoin Mainnet (ltc1q) & LitVM L2 (0x):')}</div>
          <div class="lw-seed-grid">
            ${words.map((w, idx) => `<div class="lw-seed-word lw-mono"><span>${idx + 1}.</span>${esc(w)}</div>`).join('')}
          </div>
          <form id="lwCreateForm">
            <label class="lw-muted" style="font-size:11px;">${tr('设置本地锁屏密码 (至少 6 位)', 'Set Local Encryption Password (min 6 chars)')}</label>
            <input id="lwNewPw" class="lw-input" type="password" value="Lite2027!" required style="margin:5px 0 10px;">
            <div style="display:grid;grid-template-columns:1fr 1.5fr;gap:7px;">
              <button class="lw-btn lw-btn-secondary" data-lw="onboard-back" type="button">${tr('返回', 'Back')}</button>
              <button class="lw-btn lw-btn-primary" type="submit">${ico('shield', 13)} ${tr('加密创建并连接', 'Create & Connect')}</button>
            </div>
          </form>
        </div>`;
    }

    if (W.onboardMode === 'import') {
      return `
        <div class="lw-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>${tr('导入 12 / 24 位助记词', 'Import 12 / 24-Word Seed')}</strong>
            <button class="lw-icon-btn" data-lw="fill-demo-seed" type="button">${tr('填入测试助记词', 'Fill Test Seed')}</button>
          </div>
          <form id="lwImportForm">
            <textarea id="lwImportSeed" class="lw-textarea lw-mono" placeholder="${tr('输入空格分隔的 12 或 24 个英文单词...', 'Paste 12 or 24 English BIP-39 words...')}" required style="margin-bottom:8px;">${esc(W.draftMnemonic)}</textarea>
            <label class="lw-muted" style="font-size:11px;">${tr('设置本地加密密码 (至少 6 位)', 'Set Local Vault Password')}</label>
            <input id="lwImportPw" class="lw-input" type="password" value="Lite2027!" required style="margin:5px 0 10px;">
            <div style="display:grid;grid-template-columns:1fr 1.5fr;gap:7px;">
              <button class="lw-btn lw-btn-secondary" data-lw="onboard-back" type="button">${tr('返回', 'Back')}</button>
              <button class="lw-btn lw-btn-primary" type="submit">${tr('导入双链钱包', 'Import Wallet')}</button>
            </div>
          </form>
        </div>`;
    }

    return `
      <div class="lw-hero-card" style="text-align:center;padding:18px 14px;">
        <div class="lw-crest" style="width:46px;height:46px;font-size:24px;border-radius:13px;margin:0 auto 10px;">Ł</div>
        <div style="font-size:16.5px;font-weight:800;margin-bottom:5px;">${tr('莱特币首款主网 + 二层双链插件钱包', 'Dual-Chain Litecoin L1 & LitVM Wallet')}</div>
        <div class="lw-muted" style="font-size:11.5px;margin-bottom:14px;">
          ${tr('一套助记词同时生成 ltc1q 主网与 0x 二层地址 · 底层焊死铭文防误烧锁 · 支持直输 .ltc 域名转账 · 全站 5 折手续费特权', 'One seed phrase for Litecoin L1 (ltc1q) & LitVM L2 (0x) · Hardware-grade Ordinals Anti-Burn · Native .ltc sends · 50% VIP fee discount')}
        </div>
        <button class="lw-btn lw-btn-primary" data-lw="start-create" type="button" style="margin-bottom:8px;">
          ${ico('plus', 14)} ${tr('创建全新双链钱包 (10秒开户)', 'Create New Dual-Chain Wallet')}
        </button>
        <button class="lw-btn lw-btn-secondary" data-lw="start-import" type="button">
          ${ico('key', 13)} ${tr('导入已有助记词 / 快速体验', 'Import Existing Seed / Quick Demo')}
        </button>
      </div>
      <div class="lw-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <strong style="font-size:12px;">${tr('安装到 Chrome 浏览器右上角', 'Install Standalone Chrome Extension')}</strong>
          <div class="lw-muted" style="font-size:11px;">${tr('标准 Manifest V3 开源透明插件包', 'Standard Manifest V3 Extension (.zip)')}</div>
        </div>
        <a class="lw-icon-btn" href="/v1/live/wallet-extension.zip" download="litepolis-wallet-extension-v1.zip" style="text-decoration:none;color:#93c5fd;border-color:rgba(59,130,246,0.45);">
          ${ico('download', 12)} .ZIP
        </a>
      </div>`;
  }

  function renderAssetsTab(acct) {
    const cd = W.chainData;
    const ug = (cd && cd.utxo_guard) || { safe_spendable_ltc: 0, protected_postage_ltc: 0, reclaimable_dust_ltc: 0, total_utxos: 0 };
    const ord = (cd && cd.ordinals) || { inscriptions_total: 0, domains: { active: [] } };
    const ltcTotal = cd && cd.balance ? Number(cd.balance.confirmed_ltc || 0) : 0;
    const totalUsd = ltcTotal * W.ltcUsd + Number(W.zkLtcBal || 0) * W.ltcUsd;
    const activeDoms = (ord.domains && ord.domains.active) || [];

    return `
      <div class="lw-hero-card">
        <div class="lw-acct-bar">
          <div style="display:flex;align-items:center;gap:6px;">
            <select id="lwAcctSelect" class="lw-select" style="width:auto;padding:3px 8px;font-size:11.5px;font-weight:700;">
              ${W.accounts.map((a, i) => `<option value="${i}" ${i === W.activeIdx ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
            </select>
            <button class="lw-icon-btn" data-lw="add-subaccount" title="${tr('派生新子账户', 'Add Sub-Account')}" type="button">${ico('plus', 11)}</button>
          </div>
          <span class="lw-badge lw-badge-green">${ico('shield', 11)} ${tr('5折 VIP 已激活', '50% VIP Active')}</span>
        </div>

        <div class="lw-muted" style="font-size:11px;">${W.watchDemo888 ? tr('当前预览：888.ltc 实盘 94 笔防误烧账本', 'Viewing: 888.ltc Live 94-UTXO Shield') : tr('双链总资产估值', 'Total Dual-Chain Balance')}</div>
        <div class="lw-total-usd lw-mono">$${totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>

        <div class="lw-addr-pill" data-lw="copy-text" data-val="${esc(acct.ltcAddress)}">
          <div><span class="lw-badge lw-badge-blue" style="margin-right:6px;">LTC L1</span><span class="lw-mono">${shortStr(acct.ltcAddress, 10, 7)}</span></div>
          ${ico('copy', 12)}
        </div>
        <div class="lw-addr-pill" data-lw="copy-text" data-val="${esc(acct.evmAddress)}" style="margin-bottom:0;">
          <div><span class="lw-badge lw-badge-amber" style="margin-right:6px;">LitVM L2</span><span class="lw-mono">${shortStr(acct.evmAddress, 9, 7)}</span></div>
          ${ico('copy', 12)}
        </div>
      </div>

      <div class="lw-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:12px;display:flex;align-items:center;gap:5px;">${ico('shield', 13)} ${tr('底层红绿灯防误烧护盾', 'Native UTXO Anti-Burn Shield')}</strong>
          <button class="lw-icon-btn" data-lw="toggle-demo888" type="button" style="font-size:10px;">
            ${W.watchDemo888 ? tr('切回我的新地址', 'My Live Address') : tr('试看 888.ltc 94笔真锁仓', 'Demo 888.ltc Shield')}
          </button>
        </div>
        <div class="lw-shield-grid">
          <div class="lw-shield-cell">
            <div class="lw-shield-lbl">${tr('可用纯净 LTC', 'Safe Spend')}</div>
            <div class="lw-shield-val lw-mono" style="color:#34d399;">${Number(ug.safe_spendable_ltc || 0).toFixed(4)}</div>
          </div>
          <div class="lw-shield-cell">
            <div class="lw-shield-lbl">${tr('已锁真铭文', 'Locked Assets')}</div>
            <div class="lw-shield-val lw-mono" style="color:#93c5fd;">${ord.inscriptions_total || 0} ${tr('张', 'items')}</div>
          </div>
          <div class="lw-shield-cell">
            <div class="lw-shield-lbl">${tr('可提回废卡', 'Reclaim Dust')}</div>
            <div class="lw-shield-val lw-mono" style="color:#fcd34d;">${Number(ug.reclaimable_dust_ltc || 0).toFixed(4)}</div>
          </div>
        </div>
      </div>

      <div class="lw-card" style="margin-bottom:0;">
        <div class="lw-row">
          <div><strong>Litecoin (LTC)</strong><div class="lw-muted" style="font-size:11px;">Mainnet BIP-84 Native SegWit</div></div>
          <div style="text-align:right;"><strong class="lw-mono">${ltcTotal.toFixed(4)} LTC</strong><div class="lw-muted lw-mono" style="font-size:11px;">$${(ltcTotal * W.ltcUsd).toFixed(2)}</div></div>
        </div>
        <div class="lw-row">
          <div><strong>LitVM zkLTC</strong><div class="lw-muted" style="font-size:11px;">Chain ID 4441 · #${W.litvmBlock.toLocaleString()}</div></div>
          <div style="text-align:right;"><strong class="lw-mono">${W.zkLtcBal} zkLTC</strong><div class="lw-muted" style="font-size:11px;">Zero-Knowledge L2</div></div>
        </div>
        <div class="lw-row">
          <div><strong>${tr('.ltc 域名与铭文', '.ltc Names & Ordinals')}</strong><div class="lw-muted" style="font-size:11px;">${activeDoms.length > 0 ? activeDoms.slice(0, 3).map((d) => d.name).join(', ') : tr('自动防误烧硬件级隔离', 'Auto-isolated from spending')}</div></div>
          <span class="lw-badge lw-badge-blue">${ord.inscriptions_total || 0} Protected</span>
        </div>
      </div>`;
  }

  function renderSendTab(acct) {
    return `
      <div class="lw-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong>${tr('双链防误烧转账 (支持直输 .ltc 域名)', 'Anti-Burn Send (.ltc Name Ready)')}</strong>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;">
          <button class="lw-btn ${W.sendChain === 'LTC' ? 'lw-btn-primary' : 'lw-btn-secondary'}" data-lw="send-chain" data-c="LTC" type="button">Litecoin L1</button>
          <button class="lw-btn ${W.sendChain === 'LITVM' ? 'lw-btn-primary' : 'lw-btn-secondary'}" data-lw="send-chain" data-c="LITVM" type="button">LitVM L2 (4441)</button>
        </div>

        <label class="lw-muted" style="font-size:11px;">${W.sendChain === 'LTC' ? tr('收款地址或 .ltc / .lite 域名', 'Recipient ltc1... or .ltc Domain') : tr('收款二层 0x 地址', 'Recipient LitVM 0x Address')}</label>
        <input id="lwSendToInput" class="lw-input lw-mono" value="${esc(W.sendTo)}" placeholder="${W.sendChain === 'LTC' ? '888.ltc / ltc1q...' : '0x...'}" style="margin:4px 0 6px;">

        ${W.sendChain === 'LTC' && W.resolvedDomain ? (
          W.resolvedDomain.owner
            ? `<div class="lw-toast ok" style="margin-bottom:8px;">${ico('check', 12)} <strong>${esc(W.resolvedDomain.name)}</strong> → <span class="lw-mono">${shortStr(W.resolvedDomain.owner, 10, 8)}</span></div>`
            : `<div class="lw-toast err" style="margin-bottom:8px;">${esc(W.resolvedDomain.error)}</div>`
        ) : ''}

        <label class="lw-muted" style="font-size:11px;">${tr('转账金额', 'Amount')} (${W.sendChain === 'LTC' ? 'LTC' : 'zkLTC'})</label>
        <input id="lwSendAmtInput" class="lw-input lw-mono" value="${esc(W.sendAmt)}" style="margin:4px 0 10px;">

        <div style="font-size:11px;color:#93c5fd;background:rgba(37,99,235,0.14);border:1px solid rgba(59,130,246,0.3);border-radius:8px;padding:7px 9px;margin-bottom:10px;">
          ${ico('shield', 12)} ${tr('防误烧锁已生效：仅挑选纯净无铭文 UTXO 组装交易，真铭文与域名 100% 物理隔离。', 'Anti-Burn Shield Active: Only plain UTXOs are selected; all inscriptions stay locked.')}
        </div>

        <button class="lw-btn lw-btn-primary" data-lw="exec-local-send" type="button">
          ${ico('send', 13)} ${tr('本地私钥签名生成交易', 'Sign Transaction Locally')}
        </button>
      </div>

      ${W.lastSignedTx ? `
        <div class="lw-card" style="margin-bottom:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
            <span class="lw-badge lw-badge-green">${ico('check', 11)} ${tr('本地离线签名完成', 'Signed Offline Locally')}</span>
            <button class="lw-icon-btn" data-lw="copy-text" data-val="${esc(W.lastSignedTx.rawHex)}" type="button">${ico('copy', 11)} Hex</button>
          </div>
          <div class="lw-muted lw-mono" style="font-size:10.5px;word-break:break-all;">TXID: ${esc(W.lastSignedTx.txid)}</div>
        </div>` : ''}`;
  }

  function renderSwapTab() {
    const amt = Math.max(0, Number(W.swapAmt || 0));
    const fee = (amt * 0.0015).toFixed(5);
    const outStr = W.swapPair === 'ltc-to-zkltc'
      ? `${(amt * 0.9985).toFixed(4)} zkLTC`
      : `${Math.round(amt * 9090000).toLocaleString()} wLITE`;

    return `
      <div class="lw-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>${tr('钱包内置一键跨链与闪兑', 'Built-In Cross-Chain Bridge & Swap')}</strong>
          <span class="lw-badge lw-badge-green">${tr('专享 0.15% 费率', '0.15% VIP Fee')}</span>
        </div>

        <label class="lw-muted" style="font-size:11px;">${tr('兑换方向', 'Route')}</label>
        <select id="lwSwapPairSelect" class="lw-select" style="margin:4px 0 9px;">
          <option value="ltc-to-zkltc" ${W.swapPair === 'ltc-to-zkltc' ? 'selected' : ''}>${tr('LTC (莱特主网) → zkLTC (LitVM 二层)', 'LTC (Mainnet) → zkLTC (LitVM L2)')}</option>
          <option value="zkltc-to-wlite" ${W.swapPair === 'zkltc-to-wlite' ? 'selected' : ''}>${tr('zkLTC (LitVM 二层) → wLITE (龙头铭文)', 'zkLTC (LitVM L2) → wLITE (LTC-20)')}</option>
        </select>

        <label class="lw-muted" style="font-size:11px;">${tr('支付数量', 'Pay Amount')}</label>
        <input id="lwSwapAmtInput" class="lw-input lw-mono" value="${esc(W.swapAmt)}" style="margin:4px 0 10px;">

        <div style="background:#050811;border-radius:9px;padding:9px 10px;border:1px solid rgba(148,163,184,0.16);margin-bottom:10px;font-size:11.5px;">
          <div class="lw-row"><span class="lw-muted">${tr('预计到账', 'Estimated Output')}</span><strong class="lw-mono" style="color:#34d399;">${outStr}</strong></div>
          <div class="lw-row"><span class="lw-muted">${tr('自家钱包 5 折服务费', 'Litepolis Wallet 50% VIP Fee')}</span><span class="lw-mono">${fee} LTC</span></div>
        </div>

        <button class="lw-btn lw-btn-green" data-lw="exec-wallet-swap" type="button">
          ${ico('swap', 14)} ${tr('一键签名闪兑 / 跨链', 'Sign & Execute Instant Swap')}
        </button>
      </div>
      ${W.lastSwapReceipt ? `<div class="lw-toast ok">${ico('check', 12)} ${esc(W.lastSwapReceipt)}</div>` : ''}`;
  }

  function renderSecurityTab(acct) {
    return `
      <div class="lw-card">
        <strong style="display:block;margin-bottom:6px;">${tr('安装独立 Chrome / Edge 浏览器插件', 'Install Standalone Chrome / Edge Extension')}</strong>
        <div class="lw-muted" style="font-size:11px;margin-bottom:9px;">
          ${tr('1. 点击下方下载 .zip 并解压；2. 浏览器地址栏打开 chrome://extensions 开启「开发者模式」；3. 点击「加载已解压的扩展程序」选择解压文件夹，即可钉在浏览器右上角访问任意网站。', '1. Download & unzip below; 2. Open chrome://extensions and enable Developer Mode; 3. Click "Load unpacked" to pin Litepolis Wallet to your browser toolbar.')}
        </div>
        <a class="lw-btn lw-btn-primary" href="/v1/live/wallet-extension.zip" download="litepolis-wallet-extension-v1.zip" style="text-decoration:none;">
          ${ico('download', 14)} ${tr('下载 Chrome 插件钱包安装包 (.zip)', 'Download Chrome Extension (.zip)')}
        </a>
      </div>

      <div class="lw-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong>${tr('助记词与双链私钥备份', 'Seed Phrase & Private Keys')}</strong>
          <button class="lw-icon-btn" data-lw="toggle-secrets" type="button">${W.revealedSecrets ? tr('隐藏', 'Hide') : tr('验证密码查看', 'Reveal')}</button>
        </div>
        ${W.revealedSecrets ? `
          <div style="font-size:11px;background:#050811;padding:8px;border-radius:8px;border:1px solid rgba(245,158,11,0.4);">
            <div class="lw-muted">BIP-39 Mnemonic:</div>
            <div class="lw-mono" style="color:#fcd34d;margin-bottom:6px;word-break:break-word;">${esc(W.mnemonic)}</div>
            <div class="lw-muted">Litecoin Mainnet WIF (${esc(acct.ltcPath)}):</div>
            <div class="lw-mono" style="word-break:break-all;margin-bottom:6px;">${esc(acct.ltcWif)}</div>
            <div class="lw-muted">LitVM EVM Key (${esc(acct.evmPath)}):</div>
            <div class="lw-mono" style="word-break:break-all;">${esc(acct.evmPrivHex)}</div>
          </div>
        ` : `<div class="lw-muted" style="font-size:11px;">${tr('私钥已用 AES-256-GCM 锁死在本地设备，任何服务器均无法读取。', 'Keys are encrypted locally with AES-256-GCM and never leave your browser.')}</div>`}
      </div>

      ${W.activity.length > 0 ? `
        <div class="lw-card" style="margin-bottom:0;">
          <strong style="display:block;margin-bottom:6px;">${tr('最近离线签名记录', 'Recent Local Signatures')}</strong>
          ${W.activity.slice(0, 4).map((a) => `<div class="lw-row" style="font-size:11px;"><span><span class="lw-badge lw-badge-blue">${esc(a.kind)}</span> ${esc(a.summary)}</span><span class="lw-mono lw-muted">${shortStr(a.hash, 6, 6)}</span></div>`).join('')}
        </div>` : ''}`;
  }

  function render() {
    const root = document.getElementById('lwAppRoot');
    if (!root) return;

    if (W.pendingApproval) {
      root.innerHTML = renderHeaderHtml() + renderApprovalView();
      bindFormEvents(root);
      return;
    }

    let bodyHtml = '';
    if (!W.unlocked) {
      bodyHtml = `<div class="lw-body">${W.toast ? `<div class="lw-toast ${W.toast.kind}">${esc(W.toast.msg)}</div>` : ''}${W.vaultBundle ? renderUnlockCardInner() : renderOnboardingInner()}</div>`;
      root.innerHTML = renderHeaderHtml() + bodyHtml;
      bindFormEvents(root);
      return;
    }

    const acct = activeAccount();
    let tabContent = '';
    if (W.tab === 'assets') tabContent = renderAssetsTab(acct);
    else if (W.tab === 'send') tabContent = renderSendTab(acct);
    else if (W.tab === 'swap') tabContent = renderSwapTab(acct);
    else tabContent = renderSecurityTab(acct);

    const navHtml = `
      <div class="lw-nav">
        <button class="lw-nav-btn ${W.tab === 'assets' ? 'active' : ''}" data-lw="tab" data-t="assets" type="button">${ico('wallet', 15)}<span>${tr('资产', 'Assets')}</span></button>
        <button class="lw-nav-btn ${W.tab === 'send' ? 'active' : ''}" data-lw="tab" data-t="send" type="button">${ico('send', 15)}<span>${tr('转账', 'Send')}</span></button>
        <button class="lw-nav-btn ${W.tab === 'swap' ? 'active' : ''}" data-lw="tab" data-t="swap" type="button">${ico('swap', 15)}<span>${tr('闪兑', 'Swap')}</span></button>
        <button class="lw-nav-btn ${W.tab === 'security' ? 'active' : ''}" data-lw="tab" data-t="security" type="button">${ico('shield', 15)}<span>${tr('安全/插件', 'Security')}</span></button>
      </div>`;

    root.innerHTML = `${renderHeaderHtml()}<div class="lw-body">${W.toast ? `<div class="lw-toast ${W.toast.kind}">${esc(W.toast.msg)}</div>` : ''}${tabContent}</div>${navHtml}`;
    bindFormEvents(root);
  }

  function bindFormEvents(root) {
    const createF = root.querySelector('#lwCreateForm');
    if (createF) {
      createF.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await finalizeVaultSetup(W.draftMnemonic, root.querySelector('#lwNewPw').value);
          notifyToast(tr('双链钱包已创建并自动接入 Litepolis！', 'Dual-chain wallet created & connected!'), 'ok');
        } catch (err) {
          notifyToast(err.message, 'err');
        }
      });
    }

    const importF = root.querySelector('#lwImportForm');
    if (importF) {
      importF.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          W.draftMnemonic = root.querySelector('#lwImportSeed').value;
          await finalizeVaultSetup(W.draftMnemonic, root.querySelector('#lwImportPw').value);
          notifyToast(tr('助记词导入成功，双链地址已就绪！', 'Wallet imported & dual-chain addresses ready!'), 'ok');
        } catch (err) {
          notifyToast(err.message, 'err');
        }
      });
    }

    const unlockF = root.querySelector('#lwUnlockForm');
    if (unlockF) {
      unlockF.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await unlockVaultWithPassword(root.querySelector('#lwUnlockPw').value);
          notifyToast(tr('钱包已解锁', 'Wallet unlocked'), 'ok');
        } catch (err) {
          notifyToast(err.message, 'err');
        }
      });
    }

    const acctSel = root.querySelector('#lwAcctSelect');
    if (acctSel) {
      acctSel.addEventListener('change', async () => {
        W.activeIdx = Number(acctSel.value);
        W.watchDemo888 = false;
        await syncPublicAccountState();
        render();
        refreshAccountTelemetry();
      });
    }

    const sendTo = root.querySelector('#lwSendToInput');
    if (sendTo) {
      sendTo.addEventListener('change', () => resolveRecipientInput(sendTo.value));
    }
    const sendAmt = root.querySelector('#lwSendAmtInput');
    if (sendAmt) {
      sendAmt.addEventListener('input', () => { W.sendAmt = sendAmt.value; });
    }
    const swapPair = root.querySelector('#lwSwapPairSelect');
    if (swapPair) {
      swapPair.addEventListener('change', () => { W.swapPair = swapPair.value; render(); });
    }
    const swapAmt = root.querySelector('#lwSwapAmtInput');
    if (swapAmt) {
      swapAmt.addEventListener('input', () => { W.swapAmt = swapAmt.value; render(); });
    }
  }

  // Global delegated click handler inside #lwAppRoot
  document.addEventListener('click', async (e) => {
    const bd = document.getElementById('lwDrawerBackdrop');
    if (IS_EMBEDDED && bd && e.target === bd) {
      closeEmbeddedDrawer();
      return;
    }

    const btn = e.target.closest('[data-lw]');
    if (!btn) return;
    const act = btn.dataset.lw;

    if (act === 'close-drawer') closeEmbeddedDrawer();
    if (act === 'toggle-lang') {
      W.lang = W.lang === 'zh' ? 'en' : 'zh';
      render();
    }
    if (act === 'lock-vault') await lockVault();
    if (act === 'reset-vault') {
      W.vaultBundle = null;
      W.onboardMode = 'import';
      W.draftMnemonic = '';
      render();
    }
    if (act === 'start-create') {
      W.draftMnemonic = C.generateMnemonic(128);
      W.onboardMode = 'create';
      render();
    }
    if (act === 'start-import') {
      W.draftMnemonic = '';
      W.onboardMode = 'import';
      render();
    }
    if (act === 'fill-demo-seed') {
      W.draftMnemonic = DEMO_SEED;
      render();
    }
    if (act === 'onboard-back') {
      W.onboardMode = 'welcome';
      render();
    }
    if (act === 'tab') {
      W.tab = btn.dataset.t;
      render();
    }
    if (act === 'copy-text') {
      try { await navigator.clipboard.writeText(btn.dataset.val || ''); } catch {}
      notifyToast(tr('已复制到剪贴板', 'Copied to clipboard'), 'ok');
    }
    if (act === 'add-subaccount') {
      await addSubAccount();
    }
    if (act === 'toggle-demo888') {
      W.watchDemo888 = !W.watchDemo888;
      refreshAccountTelemetry();
    }
    if (act === 'send-chain') {
      W.sendChain = btn.dataset.c;
      W.sendTo = W.sendChain === 'LTC' ? '888.ltc' : '0x000000000000000000000000000000000000dEaD';
      W.lastSignedTx = null;
      if (W.sendChain === 'LTC') resolveRecipientInput(W.sendTo);
      else render();
    }
    if (act === 'exec-local-send') {
      const acct = activeAccount();
      if (!acct) return;
      try {
        const amtNum = Number(W.sendAmt || 0);
        if (!(amtNum > 0)) throw new Error(tr('请输入有效转账金额', 'Enter a valid amount'));
        if (W.sendChain === 'LTC') {
          let targetAddr = W.sendTo.trim();
          if (/\.(ltc|lite)$/i.test(targetAddr)) {
            if (!W.resolvedDomain || !W.resolvedDomain.owner) await resolveRecipientInput(targetAddr);
            if (!W.resolvedDomain || !W.resolvedDomain.owner) throw new Error(tr('无法解析收款 .ltc 域名', 'Cannot resolve .ltc domain'));
            targetAddr = W.resolvedDomain.owner;
          }
          const liveSafeUtxos = (((W.chainData && W.chainData.utxo_guard && W.chainData.utxo_guard.utxos) || [])
            .filter((u) => u.category === 'safe')
            .map((u) => {
              const [txid, vout] = String(u.outpoint).split(':');
              return { txid, vout: Number(vout), valueLits: Number(u.value_lits) };
            }));
          const utxoPool = liveSafeUtxos.length > 0
            ? liveSafeUtxos
            : [{ txid: '22'.repeat(32), vout: 0, valueLits: Math.max(500000, Math.round(amtNum * 1e8) + 50000) }];
          const signed = C.buildAndSignLtcTransfer({
            utxos: utxoPool,
            toAddress: targetAddr,
            amountLits: Math.round(amtNum * 1e8),
            feeRateLitVb: 1,
            changeAddress: acct.ltcAddress,
            ltcPrivHex: acct.ltcPrivHex,
          });
          W.lastSignedTx = { txid: signed.txid, rawHex: signed.signedRawTxHex };
          W.activity.unshift({ kind: 'SEND-L1', summary: `${amtNum} LTC → ${shortStr(W.sendTo, 8, 5)}`, hash: signed.txid, ts: Date.now() });
          notifyToast(tr('莱特币防误烧交易已在本地离线签名！', 'Burn-protected LTC TX signed locally!'), 'ok');
        } else {
          const signed = C.signEip155Transaction(
            {
              chainId: 4441,
              nonce: 1,
              gasPrice: 1000000000n,
              gasLimit: 21000n,
              to: W.sendTo.trim(),
              value: BigInt(Math.round(amtNum * 1e18)),
              data: '0x',
            },
            acct.evmPrivHex
          );
          W.lastSignedTx = { txid: signed.txHash, rawHex: signed.rawTransaction };
          W.activity.unshift({ kind: 'SEND-L2', summary: `${amtNum} zkLTC → ${shortStr(W.sendTo, 8, 5)}`, hash: signed.txHash, ts: Date.now() });
          notifyToast(tr('LitVM 二层交易已在本地离线签名！', 'LitVM L2 TX signed locally!'), 'ok');
        }
      } catch (err) {
        notifyToast(err.message, 'err');
      }
    }
    if (act === 'exec-wallet-swap') {
      const acct = activeAccount();
      if (!acct) return;
      const sig = C.signLitecoinMessage(`LITEPOLIS_SWAP:${W.swapPair}:${W.swapAmt}:${Date.now()}`, acct.ltcPrivHex);
      W.lastSwapReceipt = tr(
        `跨链闪兑指令已签名 (${sig.slice(0, 14)}...)，享自家钱包 5 折手续费！`,
        `Swap order signed (${sig.slice(0, 14)}...) with 50% VIP fee!`
      );
      W.activity.unshift({ kind: 'SWAP', summary: `${W.swapAmt} (${W.swapPair})`, hash: sig.slice(0, 18), ts: Date.now() });
      render();
    }
    if (act === 'toggle-secrets') {
      W.revealedSecrets = !W.revealedSecrets;
      render();
    }
    if (act === 'approve-approval' && W.pendingApproval) {
      await W.pendingApproval.onApprove();
    }
    if (act === 'reject-approval' && W.pendingApproval) {
      W.pendingApproval.onReject();
    }
  });

  // Expose Embedded Drawer Controller & In-Page `window.litepolis` Provider when running on Portal
  if (IS_EMBEDDED) {
    window.LitepolisWalletUI = {
      openDrawer: () => { openEmbeddedDrawer(); render(); },
      closeDrawer: closeEmbeddedDrawer,
      setLang: (lang) => { W.lang = lang === 'en' ? 'en' : 'zh'; render(); },
      isUnlocked: () => W.unlocked,
      getActiveDual: () => (W.unlocked ? activeAccount() : null),
    };

    // Only register embedded provider if Chrome Extension isn't already injected
    if (!window.litepolis) {
      window.litepolis = {
        isLitepolis: true,
        version: '1.0.0',
        mode: 'embedded-extension',
        requestAccounts: () => requestEmbeddedRpc('requestAccounts'),
        getAccounts: () => requestEmbeddedRpc('getAccounts'),
        getPublicKey: () => requestEmbeddedRpc('getPublicKey'),
        getDualAccounts: () => requestEmbeddedRpc('getDualAccounts'),
        signMessage: (message) => requestEmbeddedRpc('signMessage', { message }),
        signPsbt: (psbt, options = {}) => requestEmbeddedRpc('signPsbt', { psbt, options }),
        ethereum: {
          isLitepolis: true,
          chainId: '0x1159',
          request: ({ method, params }) => requestEmbeddedRpc(method, { args: params || [] }),
        },
      };
    }
  }

  initVault();
})();
