/**
 * Litepolis Wallet — Content Script Bridge
 * Injects `window.litepolis` (L1 Ordinals/PSBT + LitVM L2 EIP-1193) and relays messages to MV3 Service Worker.
 */
(() => {
  'use strict';

  try {
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('inpage_provider.js');
    script.async = false;
    (document.head || document.documentElement).appendChild(script);
    script.onload = () => script.remove();
  } catch {}

  window.addEventListener('message', (event) => {
    if (event.source !== window || !event.data || event.data.target !== 'LITEPOLIS_CONTENT') return;
    const { id, method, params } = event.data;
    chrome.runtime.sendMessage(
      {
        channel: 'LW_DAPP_RPC',
        method,
        params,
        origin: window.location.origin,
      },
      (resp) => {
        const err = chrome.runtime.lastError ? chrome.runtime.lastError.message : (resp && !resp.ok ? resp.error : null);
        window.postMessage(
          {
            target: 'LITEPOLIS_INPAGE',
            id,
            error: err || null,
            result: resp && resp.ok ? resp.result : null,
            dual: resp && resp.dual ? resp.dual : null,
          },
          '*'
        );
      }
    );
  });
})();
