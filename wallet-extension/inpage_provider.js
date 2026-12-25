/**
 * Litepolis Wallet — In-Page Web3 Provider (`window.litepolis`)
 * Compatible with Litescribe / UniSat L1 PSBT API + EIP-1193 LitVM Layer-2 (Chain ID 4441).
 */
(() => {
  'use strict';
  if (window.litepolis && window.litepolis.isLitepolis) return;

  let seq = 0;
  const inflight = new Map();
  const listeners = new Map();

  window.addEventListener('message', (event) => {
    if (event.source !== window || !event.data || event.data.target !== 'LITEPOLIS_INPAGE') return;
    const { id, error, result } = event.data;
    const pending = inflight.get(id);
    if (!pending) return;
    inflight.delete(id);
    if (error) pending.reject(new Error(error));
    else pending.resolve(result);
  });

  function rpcCall(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = 'lw-' + (++seq) + '-' + Date.now();
      inflight.set(id, { resolve, reject });
      window.postMessage({ target: 'LITEPOLIS_CONTENT', id, method, params }, '*');
      setTimeout(() => {
        if (inflight.has(id)) {
          inflight.delete(id);
          reject(new Error('Litepolis Wallet request timed out'));
        }
      }, 120000);
    });
  }

  const ethereumProvider = {
    isLitepolis: true,
    chainId: '0x1159', // LitVM 4441
    request({ method, params }) {
      return rpcCall(method, { args: params || [] });
    },
    on(evt, fn) {
      if (!listeners.has(evt)) listeners.set(evt, new Set());
      listeners.get(evt).add(fn);
    },
    removeListener(evt, fn) {
      if (listeners.has(evt)) listeners.get(evt).delete(fn);
    },
  };

  window.litepolis = {
    isLitepolis: true,
    version: '10.0.0',
    mode: 'extension',
    requestAccounts: () => rpcCall('requestAccounts'),
    getAccounts: () => rpcCall('getAccounts'),
    getPublicKey: () => rpcCall('getPublicKey'),
    getDualAccounts: () => rpcCall('getDualAccounts'),
    signMessage: (message, type = 'ecdsa') => rpcCall('signMessage', { message, type }),
    signPsbt: (psbtHexOrBase64, options = {}) => rpcCall('signPsbt', { psbt: psbtHexOrBase64, options }),
    inscribe: (params = {}) => rpcCall('inscribe', params),
    sendLitecoin: (toAddress, lits, options = {}) => rpcCall('sendLitecoin', { toAddress, lits, options }),
    ethereum: ethereumProvider,
    on: ethereumProvider.on,
    removeListener: ethereumProvider.removeListener,
  };

  window.dispatchEvent(new CustomEvent('litepolis#initialized'));
})();
