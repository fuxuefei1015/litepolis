/**
 * Litepolis Wallet — Manifest V3 Background Service Worker
 * Coordinates dApp RPC requests (BIP-174 PSBT signing, Litecoin messages & LitVM Chain 4441 EIP-1193)
 * with user approval popups while keeping private keys strictly encrypted in local storage.
 */
'use strict';

const pendingRequests = new Map();

async function getPublicAccountSummary() {
  const data = await chrome.storage.local.get(['lw_public_state']);
  return data.lw_public_state || null;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;

  // Popup resolving an approval request
  if (msg.channel === 'LW_POPUP_RESOLVE') {
    const item = pendingRequests.get(msg.reqId);
    if (item) {
      pendingRequests.delete(msg.reqId);
      chrome.storage.local.remove('lw_pending_approval');
      item.sendResponse(msg.error ? { ok: false, error: msg.error } : { ok: true, result: msg.result });
    }
    sendResponse({ ack: true });
    return false;
  }

  if (msg.channel !== 'LW_DAPP_RPC') return false;

  (async () => {
    const method = String(msg.method || '');
    const params = msg.params || {};
    const origin = (sender && sender.origin) || msg.origin || 'unknown-origin';
    const pub = await getPublicAccountSummary();

    // Read-only fast paths when already connected
    if (method === 'getAccounts') {
      sendResponse({ ok: true, result: pub && pub.ltcAddress ? [pub.ltcAddress] : [] });
      return;
    }
    if (method === 'getPublicKey') {
      sendResponse({ ok: true, result: (pub && pub.ltcPubkeyHex) || '' });
      return;
    }
    if (method === 'eth_chainId') {
      sendResponse({ ok: true, result: '0x1159' }); // 4441 in hex
      return;
    }
    if (method === 'eth_accounts') {
      sendResponse({ ok: true, result: pub && pub.evmAddress ? [pub.evmAddress] : [] });
      return;
    }
    if ((method === 'requestAccounts' || method === 'eth_requestAccounts') && pub && pub.ltcAddress) {
      sendResponse({
        ok: true,
        result: method === 'eth_requestAccounts' ? [pub.evmAddress] : [pub.ltcAddress],
        dual: pub,
      });
      return;
    }

    // Interactive user approval required (signPsbt, signMessage, sendLitecoin, eth_sendTransaction, or first connect)
    const reqId = 'req-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    pendingRequests.set(reqId, { sendResponse });
    await chrome.storage.local.set({
      lw_pending_approval: {
        reqId,
        method,
        params,
        origin,
        createdAt: Date.now(),
      },
    });

    chrome.windows.create({
      url: chrome.runtime.getURL(`popup.html?approval=${encodeURIComponent(reqId)}`),
      type: 'popup',
      width: 392,
      height: 630,
      focused: true,
    });
  })();

  return true; // keep async response channel open
});
