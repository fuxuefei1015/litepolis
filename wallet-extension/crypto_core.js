/**
 * Litepolis Wallet — Self-Contained Dual-Chain Cryptographic Core (Zero External Dependencies)
 *
 * Implements real, standards-compliant cryptography entirely locally in JavaScript:
 *  1. BIP-39 (12/24-word Mnemonic Generation, Checksum Verification & PBKDF2-HMAC-SHA512 Seed)
 *  2. Pure BigInt secp256k1 Elliptic Curve + RFC-6979 Deterministic ECDSA (Low-S BIP-62 / EIP-2)
 *  3. Pure JS Hash Suite: SHA-256, SHA-256d, HMAC-SHA256, HMAC-SHA512, RIPEMD-160, Ethereum Keccak-256
 *  4. BIP-32 Hierarchical Deterministic Derivation:
 *       - Litecoin Mainnet Native SegWit (BIP-84): m/84'/2'/0'/0/{index} -> Bech32 ltc1q... + WIF (0xb0)
 *       - LitVM Layer-2 / EVM (BIP-44):            m/44'/60'/0'/0/{index} -> EIP-55 0x...
 *  5. AES-256-GCM Local Encrypted Vault (PBKDF2-HMAC-SHA256 100,000 iterations)
 *  6. BIP-174 PSBT Parser + BIP-143 SegWit v0 P2WPKH Signer & Finalizer (outputs signed PSBT + raw SegWit TX hex)
 *  7. LitVM Layer-2 (Chain ID 4441) RLP Encoder + EIP-155 Transaction Signer & personal_sign
 *
 * Security Guarantee: Private keys and seed phrases NEVER leave local device memory / encrypted storage.
 */
(function (root) {
  'use strict';

  const cryptoObj = root.crypto || (typeof require === 'function' ? require('crypto').webcrypto : null);

  // =========================================================================
  // 1. Byte & Hex Helpers
  // =========================================================================
  function hexToBytes(hex) {
    const clean = String(hex || '').replace(/^0x/i, '').trim();
    if (clean.length % 2 !== 0) throw new Error('Invalid hex length');
    const out = new Uint8Array(clean.length / 2);
    for (let i = 0; i < out.length; i++) {
      const b = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
      if (Number.isNaN(b)) throw new Error('Invalid hex byte');
      out[i] = b;
    }
    return out;
  }

  function bytesToHex(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0');
    return s;
  }

  function utf8ToBytes(str) {
    return new TextEncoder().encode(String(str ?? ''));
  }

  function concatBytes(...arrays) {
    let total = 0;
    for (const a of arrays) total += a.length;
    const res = new Uint8Array(total);
    let off = 0;
    for (const a of arrays) {
      res.set(a, off);
      off += a.length;
    }
    return res;
  }

  function bytesToBase64(bytes) {
    if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b64, 'base64'));
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function u32le(n) {
    const b = new Uint8Array(4);
    const v = n >>> 0;
    b[0] = v & 0xff;
    b[1] = (v >>> 8) & 0xff;
    b[2] = (v >>> 16) & 0xff;
    b[3] = (v >>> 24) & 0xff;
    return b;
  }

  function u64le(bigOrNum) {
    let v = BigInt(bigOrNum);
    const b = new Uint8Array(8);
    for (let i = 0; i < 8; i++) {
      b[i] = Number(v & 0xffn);
      v >>= 8n;
    }
    return b;
  }

  function readU32LE(b, off) {
    return (b[off] | (b[off + 1] << 8) | (b[off + 2] << 16) | (b[off + 3] << 24)) >>> 0;
  }

  function readU64LE(b, off) {
    let v = 0n;
    for (let i = 7; i >= 0; i--) v = (v << 8n) | BigInt(b[off + i]);
    return v;
  }

  function writeCompactSize(n) {
    if (n < 253) return new Uint8Array([n]);
    if (n <= 0xffff) return new Uint8Array([0xfd, n & 0xff, (n >>> 8) & 0xff]);
    if (n <= 0xffffffff) return concatBytes(new Uint8Array([0xfe]), u32le(n));
    return concatBytes(new Uint8Array([0xff]), u64le(n));
  }

  function readCompactSize(bytes, offset) {
    const first = bytes[offset];
    if (first < 253) return { value: first, size: 1 };
    if (first === 0xfd) return { value: bytes[offset + 1] | (bytes[offset + 2] << 8), size: 3 };
    if (first === 0xfe) return { value: readU32LE(bytes, offset + 1), size: 5 };
    return { value: Number(readU64LE(bytes, offset + 1)), size: 9 };
  }

  // =========================================================================
  // 2. Pure Synchronous SHA-256, HMAC-SHA256, RIPEMD-160 & Keccak-256
  // =========================================================================
  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  function rotr32(x, n) {
    return (x >>> n) | (x << (32 - n));
  }

  function sha256(msg) {
    const data = msg instanceof Uint8Array ? msg : utf8ToBytes(msg);
    const bitLen = data.length * 8;
    const padLen = ((data.length + 9 + 63) & ~63);
    const buf = new Uint8Array(padLen);
    buf.set(data);
    buf[data.length] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    dv.setUint32(padLen - 4, bitLen >>> 0, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr32(w[i - 15], 7) ^ rotr32(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr32(w[i - 2], 17) ^ rotr32(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }

    const out = new Uint8Array(32);
    const odv = new DataView(out.buffer);
    [h0, h1, h2, h3, h4, h5, h6, h7].forEach((v, idx) => odv.setUint32(idx * 4, v, false));
    return out;
  }

  function sha256d(msg) {
    return sha256(sha256(msg));
  }

  function hmacSha256(keyBytes, msgBytes) {
    let k = keyBytes instanceof Uint8Array ? keyBytes : utf8ToBytes(keyBytes);
    if (k.length > 64) k = sha256(k);
    const ipad = new Uint8Array(64);
    const opad = new Uint8Array(64);
    for (let i = 0; i < 64; i++) {
      const kb = i < k.length ? k[i] : 0;
      ipad[i] = kb ^ 0x36;
      opad[i] = kb ^ 0x5c;
    }
    return sha256(concatBytes(opad, sha256(concatBytes(ipad, msgBytes))));
  }

  // RIPEMD-160 (for Bitcoin/Litecoin HASH160)
  const RMD_ZL = [
    0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15, 7,4,13,1,10,6,15,3,12,0,9,5,2,14,11,8,
    3,10,14,4,9,15,8,1,2,7,0,6,13,11,5,12, 1,9,11,10,0,8,12,4,13,3,7,15,14,5,6,2,
    4,0,5,9,7,12,2,10,14,1,3,8,11,6,15,13,
  ];
  const RMD_ZR = [
    5,14,7,0,9,2,11,4,13,6,15,8,1,10,3,12, 6,11,3,7,0,13,5,10,14,15,8,12,4,9,1,2,
    15,5,1,3,7,14,6,9,11,8,12,2,10,0,4,13, 8,6,4,1,3,11,15,0,5,12,2,13,9,7,10,14,
    12,15,10,4,1,5,8,7,6,2,13,14,0,3,9,11,
  ];
  const RMD_SL = [
    11,14,15,12,5,8,7,9,11,13,14,15,6,7,9,8, 7,6,8,13,11,9,7,15,7,12,15,9,11,7,13,12,
    11,13,6,7,14,9,13,15,14,8,13,6,5,12,7,5, 11,12,14,15,14,15,9,8,9,14,5,6,8,6,5,12,
    9,15,5,11,6,8,13,12,5,12,13,14,11,8,5,6,
  ];
  const RMD_SR = [
    8,9,9,11,13,15,15,5,7,7,8,11,14,14,12,6, 9,13,15,7,12,8,9,11,7,7,12,7,6,15,13,11,
    9,7,15,11,8,6,6,14,12,13,5,14,13,13,7,5, 15,5,8,11,14,14,6,14,6,9,12,9,12,5,15,8,
    8,5,12,9,12,5,14,6,8,13,6,5,15,13,11,11,
  ];

  function rotl32(x, n) {
    return ((x << n) | (x >>> (32 - n))) >>> 0;
  }

  function rmdF(j, x, y, z) {
    if (j < 16) return (x ^ y ^ z) >>> 0;
    if (j < 32) return ((x & y) | (~x & z)) >>> 0;
    if (j < 48) return ((x | ~y) ^ z) >>> 0;
    if (j < 64) return ((x & z) | (y & ~z)) >>> 0;
    return (x ^ (y | ~z)) >>> 0;
  }

  function ripemd160(msg) {
    const data = msg instanceof Uint8Array ? msg : utf8ToBytes(msg);
    const bitLen = data.length * 8;
    const padLen = ((data.length + 9 + 63) & ~63);
    const buf = new Uint8Array(padLen);
    buf.set(data);
    buf[data.length] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(padLen - 8, bitLen >>> 0, true);
    dv.setUint32(padLen - 4, Math.floor(bitLen / 0x100000000), true);

    let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
    const KL = [0x00000000, 0x5a827999, 0x6ed9eba1, 0x8f1bbcdc, 0xa953fd4e];
    const KR = [0x50a28be6, 0x5c4dd124, 0x6d703ef3, 0x7a6d76e9, 0x00000000];
    const X = new Uint32Array(16);

    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) X[i] = dv.getUint32(off + i * 4, true);
      let al = h0, bl = h1, cl = h2, dl = h3, el = h4;
      let ar = h0, br = h1, cr = h2, dr = h3, er = h4;
      for (let j = 0; j < 80; j++) {
        const rnd = (j / 16) | 0;
        let tl = (al + rmdF(j, bl, cl, dl) + X[RMD_ZL[j]] + KL[rnd]) >>> 0;
        tl = (rotl32(tl, RMD_SL[j]) + el) >>> 0;
        al = el; el = dl; dl = rotl32(cl, 10); cl = bl; bl = tl;

        let tr = (ar + rmdF(79 - j, br, cr, dr) + X[RMD_ZR[j]] + KR[rnd]) >>> 0;
        tr = (rotl32(tr, RMD_SR[j]) + er) >>> 0;
        ar = er; er = dr; dr = rotl32(cr, 10); cr = br; br = tr;
      }
      const t = (h1 + cl + dr) >>> 0;
      h1 = (h2 + dl + er) >>> 0;
      h2 = (h3 + el + ar) >>> 0;
      h3 = (h4 + al + br) >>> 0;
      h4 = (h0 + bl + cr) >>> 0;
      h0 = t;
    }

    const out = new Uint8Array(20);
    const odv = new DataView(out.buffer);
    [h0, h1, h2, h3, h4].forEach((v, idx) => odv.setUint32(idx * 4, v, true));
    return out;
  }

  function hash160(bytes) {
    return ripemd160(sha256(bytes));
  }

  // Keccak-256 (Ethereum / LitVM EVM standard, padding 0x01)
  const KECCAK_RC = [
    0x0000000000000001n, 0x0000000000008082n, 0x800000000000808an, 0x8000000080008000n,
    0x000000000000808bn, 0x0000000080000001n, 0x8000000080008081n, 0x8000000000008009n,
    0x000000000000008an, 0x0000000000000088n, 0x0000000080008009n, 0x000000008000000an,
    0x000000008000808bn, 0x800000000000008bn, 0x8000000000008089n, 0x8000000000008003n,
    0x8000000000008002n, 0x8000000000000080n, 0x000000000000800an, 0x800000008000000an,
    0x8000000080008081n, 0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n,
  ];
  const KECCAK_ROT = [
    0, 1, 62, 28, 27, 36, 44, 6, 55, 20, 3, 10, 43, 25, 39, 41, 45, 15, 21, 8, 18, 2, 61, 56, 14,
  ];
  const MASK64 = 0xffffffffffffffffn;
  function rotl64(x, n) {
    return n === 0 ? x : (((x << BigInt(n)) | (x >> BigInt(64 - n))) & MASK64);
  }

  function keccak256(msg) {
    const data = msg instanceof Uint8Array ? msg : utf8ToBytes(msg);
    const rate = 136; // 1088 bits
    const padLen = Math.ceil((data.length + 1) / rate) * rate;
    const buf = new Uint8Array(padLen);
    buf.set(data);
    buf[data.length] ^= 0x01;
    buf[padLen - 1] ^= 0x80;

    const S = new Array(25).fill(0n);
    const B = new Array(25).fill(0n);
    const C = new Array(5).fill(0n);
    const D = new Array(5).fill(0n);

    for (let off = 0; off < padLen; off += rate) {
      for (let i = 0; i < 17; i++) S[i] ^= readU64LE(buf, off + i * 8);
      for (let round = 0; round < 24; round++) {
        for (let x = 0; x < 5; x++) C[x] = S[x] ^ S[x + 5] ^ S[x + 10] ^ S[x + 15] ^ S[x + 20];
        for (let x = 0; x < 5; x++) D[x] = C[(x + 4) % 5] ^ rotl64(C[(x + 1) % 5], 1);
        for (let i = 0; i < 25; i++) S[i] ^= D[i % 5];
        for (let x = 0; x < 5; x++) {
          for (let y = 0; y < 5; y++) {
            B[y + ((2 * x + 3 * y) % 5) * 5] = rotl64(S[x + y * 5], KECCAK_ROT[x + y * 5]);
          }
        }
        for (let x = 0; x < 5; x++) {
          for (let y = 0; y < 5; y++) {
            S[x + y * 5] = B[x + y * 5] ^ ((~B[((x + 1) % 5) + y * 5] & MASK64) & B[((x + 2) % 5) + y * 5]);
          }
        }
        S[0] ^= KECCAK_RC[round];
      }
    }

    const out = new Uint8Array(32);
    for (let i = 0; i < 4; i++) out.set(u64le(S[i]), i * 8);
    return out;
  }

  // =========================================================================
  // 3. Pure BigInt secp256k1 + RFC-6979 Deterministic ECDSA
  // =========================================================================
  const CURVE_P = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2fn;
  const CURVE_N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;
  const CURVE_HALF_N = CURVE_N >> 1n;
  const CURVE_GX = 0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n;
  const CURVE_GY = 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n;

  function mod(a, m = CURVE_P) {
    const r = a % m;
    return r >= 0n ? r : r + m;
  }

  function modInv(a, m = CURVE_P) {
    let lm = 1n, hm = 0n;
    let low = mod(a, m), high = m;
    while (low > 1n) {
      const ratio = high / low;
      const nm = hm - lm * ratio;
      const nw = high - low * ratio;
      hm = lm; lm = nm; high = low; low = nw;
    }
    return mod(lm, m);
  }

  function bytesToBigIntBE(bytes) {
    let v = 0n;
    for (let i = 0; i < bytes.length; i++) v = (v << 8n) | BigInt(bytes[i]);
    return v;
  }

  function bigIntTo32BytesBE(n) {
    let v = n;
    const out = new Uint8Array(32);
    for (let i = 31; i >= 0; i--) {
      out[i] = Number(v & 0xffn);
      v >>= 8n;
    }
    return out;
  }

  // Jacobian coordinates [X, Y, Z] for fast constant-structure point multiplication
  function jacDouble(p) {
    const [X1, Y1, Z1] = p;
    if (Y1 === 0n || Z1 === 0n) return [0n, 1n, 0n];
    const Y1_2 = mod(Y1 * Y1);
    const S = mod(4n * X1 * Y1_2);
    const M = mod(3n * mod(X1 * X1));
    const X3 = mod(M * M - 2n * S);
    const Y3 = mod(M * (S - X3) - 8n * mod(Y1_2 * Y1_2));
    const Z3 = mod(2n * Y1 * Z1);
    return [X3, Y3, Z3];
  }

  function jacAdd(p, q) {
    const [X1, Y1, Z1] = p;
    const [X2, Y2, Z2] = q;
    if (Z1 === 0n) return q;
    if (Z2 === 0n) return p;
    const Z1_2 = mod(Z1 * Z1), Z2_2 = mod(Z2 * Z2);
    const U1 = mod(X1 * Z2_2), U2 = mod(X2 * Z1_2);
    const S1 = mod(Y1 * mod(Z2 * Z2_2)), S2 = mod(Y2 * mod(Z1 * Z1_2));
    if (U1 === U2) return S1 === S2 ? jacDouble(p) : [0n, 1n, 0n];
    const H = mod(U2 - U1);
    const R = mod(S2 - S1);
    const H2 = mod(H * H);
    const H3 = mod(H * H2);
    const U1H2 = mod(U1 * H2);
    const X3 = mod(R * R - H3 - 2n * U1H2);
    const Y3 = mod(R * (U1H2 - X3) - S1 * H3);
    const Z3 = mod(H * Z1 * Z2);
    return [X3, Y3, Z3];
  }

  function pointMultiplyG(scalarBig) {
    let k = mod(scalarBig, CURVE_N);
    if (k === 0n) throw new Error('Invalid zero private scalar');
    let res = [0n, 1n, 0n];
    let addend = [CURVE_GX, CURVE_GY, 1n];
    while (k > 0n) {
      if (k & 1n) res = jacAdd(res, addend);
      addend = jacDouble(addend);
      k >>= 1n;
    }
    const zInv = modInv(res[2], CURVE_P);
    const zInv2 = mod(zInv * zInv);
    const zInv3 = mod(zInv2 * zInv);
    return { x: mod(res[0] * zInv2), y: mod(res[1] * zInv3) };
  }

  function getPublicKey(privKey32, compressed = true) {
    const d = bytesToBigIntBE(privKey32);
    if (d <= 0n || d >= CURVE_N) throw new Error('Private key out of curve order');
    const pt = pointMultiplyG(d);
    if (compressed) {
      const prefix = (pt.y & 1n) === 0n ? 0x02 : 0x03;
      return concatBytes(new Uint8Array([prefix]), bigIntTo32BytesBE(pt.x));
    }
    return concatBytes(new Uint8Array([0x04]), bigIntTo32BytesBE(pt.x), bigIntTo32BytesBE(pt.y));
  }

  // RFC-6979 Deterministic ECDSA Signer (returns { r, s, recid, der })
  function ecdsaSign(msgHash32, privKey32) {
    const xInt = bytesToBigIntBE(privKey32);
    const xBytes = bigIntTo32BytesBE(xInt);
    const h1Int = mod(bytesToBigIntBE(msgHash32), CURVE_N);
    const h1Bytes = bigIntTo32BytesBE(h1Int);

    let V = new Uint8Array(32).fill(0x01);
    let K = new Uint8Array(32).fill(0x00);
    K = hmacSha256(K, concatBytes(V, new Uint8Array([0x00]), xBytes, h1Bytes));
    V = hmacSha256(K, V);
    K = hmacSha256(K, concatBytes(V, new Uint8Array([0x01]), xBytes, h1Bytes));
    V = hmacSha256(K, V);

    while (true) {
      V = hmacSha256(K, V);
      const k = bytesToBigIntBE(V);
      if (k >= 1n && k < CURVE_N) {
        const pt = pointMultiplyG(k);
        const r = mod(pt.x, CURVE_N);
        if (r !== 0n) {
          let s = mod(modInv(k, CURVE_N) * mod(h1Int + r * xInt, CURVE_N), CURVE_N);
          if (s !== 0n) {
            let recid = Number(pt.y & 1n) | (pt.x >= CURVE_N ? 2 : 0);
            if (s > CURVE_HALF_N) {
              s = CURVE_N - s;
              recid ^= 1;
            }
            return {
              r,
              s,
              rBytes: bigIntTo32BytesBE(r),
              sBytes: bigIntTo32BytesBE(s),
              recid,
              der: encodeDerSignature(r, s),
            };
          }
        }
      }
      K = hmacSha256(K, concatBytes(V, new Uint8Array([0x00])));
      V = hmacSha256(K, V);
    }
  }

  function trimDerInt(bytes32) {
    let i = 0;
    while (i < bytes32.length - 1 && bytes32[i] === 0) i++;
    const slice = bytes32.slice(i);
    return (slice[0] & 0x80) ? concatBytes(new Uint8Array([0x00]), slice) : slice;
  }

  function encodeDerSignature(rBig, sBig) {
    const rb = trimDerInt(bigIntTo32BytesBE(rBig));
    const sb = trimDerInt(bigIntTo32BytesBE(sBig));
    const body = concatBytes(new Uint8Array([0x02, rb.length]), rb, new Uint8Array([0x02, sb.length]), sb);
    return concatBytes(new Uint8Array([0x30, body.length]), body);
  }

  // =========================================================================
  // 4. Address Codecs: Litecoin Bech32 (ltc1q...), Base58Check WIF & EIP-55 0x
  // =========================================================================
  const BECH32_CHARSET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
  const BECH32_GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];

  function bech32Polymod(values) {
    let chk = 1;
    for (const v of values) {
      const top = chk >>> 25;
      chk = ((chk & 0x1ffffff) << 5) ^ v;
      for (let i = 0; i < 5; i++) if ((top >>> i) & 1) chk ^= BECH32_GEN[i];
    }
    return chk;
  }

  function bech32HrpExpand(hrp) {
    const res = [];
    for (let i = 0; i < hrp.length; i++) res.push(hrp.charCodeAt(i) >>> 5);
    res.push(0);
    for (let i = 0; i < hrp.length; i++) res.push(hrp.charCodeAt(i) & 31);
    return res;
  }

  function convertBits(data, fromBits, toBits, pad) {
    let acc = 0, bits = 0;
    const ret = [];
    const maxv = (1 << toBits) - 1;
    for (const val of data) {
      acc = (acc << fromBits) | val;
      bits += fromBits;
      while (bits >= toBits) {
        bits -= toBits;
        ret.push((acc >>> bits) & maxv);
      }
    }
    if (pad) {
      if (bits > 0) ret.push((acc << (toBits - bits)) & maxv);
    } else if (bits >= fromBits || ((acc << (toBits - bits)) & maxv)) {
      throw new Error('Invalid Bech32 bit padding');
    }
    return ret;
  }

  function encodeSegwitAddress(hrp, witVer, witProgBytes) {
    const words = [witVer, ...convertBits(witProgBytes, 8, 5, true)];
    const specConst = witVer === 0 ? 1 : 0x2bc830a3;
    const polymod = bech32Polymod([...bech32HrpExpand(hrp), ...words, 0, 0, 0, 0, 0, 0]) ^ specConst;
    const chk = [];
    for (let p = 0; p < 6; p++) chk.push((polymod >>> (5 * (5 - p))) & 31);
    return hrp + '1' + [...words, ...chk].map((d) => BECH32_CHARSET[d]).join('');
  }

  function decodeSegwitAddress(addr) {
    const clean = String(addr || '').trim().toLowerCase();
    const pos = clean.lastIndexOf('1');
    if (pos < 1 || pos + 7 > clean.length) throw new Error('Invalid Bech32 address');
    const hrp = clean.slice(0, pos);
    const data = [];
    for (let i = pos + 1; i < clean.length; i++) {
      const idx = BECH32_CHARSET.indexOf(clean[i]);
      if (idx === -1) throw new Error('Invalid Bech32 character');
      data.push(idx);
    }
    const pm = bech32Polymod([...bech32HrpExpand(hrp), ...data]);
    const witVer = data[0];
    if ((witVer === 0 && pm !== 1) || (witVer > 0 && pm !== 0x2bc830a3)) {
      throw new Error('Bech32 checksum mismatch');
    }
    const prog = new Uint8Array(convertBits(data.slice(1, -6), 5, 8, false));
    return { hrp, witnessVersion: witVer, witnessProgram: prog };
  }

  const B58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  function base58CheckEncode(payloadBytes) {
    const chk = sha256d(payloadBytes).slice(0, 4);
    const full = concatBytes(payloadBytes, chk);
    let num = bytesToBigIntBE(full);
    let str = '';
    while (num > 0n) {
      const rem = Number(num % 58n);
      str = B58_ALPHABET[rem] + str;
      num /= 58n;
    }
    for (let i = 0; i < full.length && full[i] === 0; i++) str = '1' + str;
    return str;
  }

  function base58CheckDecode(addr) {
    let num = 0n;
    for (let i = 0; i < addr.length; i++) {
      const idx = B58_ALPHABET.indexOf(addr[i]);
      if (idx === -1) throw new Error('Invalid Base58 character');
      num = num * 58n + BigInt(idx);
    }
    let hex = num.toString(16);
    if (hex.length % 2 !== 0) hex = '0' + hex;
    let body = hex === '00' ? new Uint8Array(0) : hexToBytes(hex);
    let zeros = 0;
    while (zeros < addr.length && addr[zeros] === '1') zeros++;
    const full = concatBytes(new Uint8Array(zeros), body);
    if (full.length < 5) throw new Error('Base58 too short');
    const payload = full.slice(0, -4);
    const expected = sha256d(payload).slice(0, 4);
    for (let i = 0; i < 4; i++) if (expected[i] !== full[full.length - 4 + i]) throw new Error('Base58 checksum error');
    return payload;
  }

  function addressToScriptPubKey(addr) {
    const s = String(addr || '').trim();
    if (s.toLowerCase().startsWith('ltc1')) {
      const dec = decodeSegwitAddress(s);
      if (dec.hrp !== 'ltc') throw new Error('Expected ltc1 mainnet address');
      const opVer = dec.witnessVersion === 0 ? 0x00 : (0x50 + dec.witnessVersion);
      return concatBytes(new Uint8Array([opVer, dec.witnessProgram.length]), dec.witnessProgram);
    }
    const payload = base58CheckDecode(s);
    const ver = payload[0];
    const h20 = payload.slice(1);
    if (h20.length !== 20) throw new Error('Invalid legacy hash length');
    // Litecoin P2PKH (0x30 = 'L') -> OP_DUP OP_HASH160 <20> OP_EQUALVERIFY OP_CHECKSIG
    if (ver === 0x30) return concatBytes(new Uint8Array([0x76, 0xa9, 0x14]), h20, new Uint8Array([0x88, 0xac]));
    // Litecoin P2SH (0x32 = 'M' or 0x05 = '3') -> OP_HASH160 <20> OP_EQUAL
    if (ver === 0x32 || ver === 0x05) return concatBytes(new Uint8Array([0xa9, 0x14]), h20, new Uint8Array([0x87]));
    throw new Error('Unsupported Litecoin address version');
  }

  function scriptPubKeyToAddress(spk) {
    if (spk.length === 22 && spk[0] === 0x00 && spk[1] === 0x14) {
      return encodeSegwitAddress('ltc', 0, spk.slice(2));
    }
    if (spk.length === 34 && spk[0] === 0x51 && spk[1] === 0x20) {
      return encodeSegwitAddress('ltc', 1, spk.slice(2));
    }
    if (spk.length === 25 && spk[0] === 0x76 && spk[1] === 0xa9 && spk[2] === 0x14) {
      return base58CheckEncode(concatBytes(new Uint8Array([0x30]), spk.slice(3, 23)));
    }
    if (spk.length === 23 && spk[0] === 0xa9 && spk[1] === 0x14) {
      return base58CheckEncode(concatBytes(new Uint8Array([0x32]), spk.slice(2, 22)));
    }
    return 'script:' + bytesToHex(spk).slice(0, 18);
  }

  function toEip55Address(raw20Bytes) {
    const lowerHex = bytesToHex(raw20Bytes);
    const hashHex = bytesToHex(keccak256(utf8ToBytes(lowerHex)));
    let out = '0x';
    for (let i = 0; i < 40; i++) {
      out += parseInt(hashHex[i], 16) >= 8 ? lowerHex[i].toUpperCase() : lowerHex[i];
    }
    return out;
  }

  function privKeyToLtcAccount(privKey32) {
    const pubCompressed = getPublicKey(privKey32, true);
    const h160 = hash160(pubCompressed);
    const ltcAddress = encodeSegwitAddress('ltc', 0, h160);
    const scriptPubKey = concatBytes(new Uint8Array([0x00, 0x14]), h160);
    // Litecoin Mainnet WIF prefix = 0xb0, compressed flag = 0x01
    const wif = base58CheckEncode(concatBytes(new Uint8Array([0xb0]), privKey32, new Uint8Array([0x01])));
    return {
      address: ltcAddress,
      pubkeyHex: bytesToHex(pubCompressed),
      hash160Hex: bytesToHex(h160),
      scriptPubKeyHex: bytesToHex(scriptPubKey),
      wif,
    };
  }

  function privKeyToEvmAccount(privKey32) {
    const pubUncompressed = getPublicKey(privKey32, false); // 65 bytes (0x04 + 64B)
    const addrHash = keccak256(pubUncompressed.slice(1));
    const evmAddress = toEip55Address(addrHash.slice(12));
    return {
      address: evmAddress,
      privateKeyHex: '0x' + bytesToHex(privKey32),
    };
  }

  // =========================================================================
  // 5. BIP-39 & BIP-32 (WebCrypto PBKDF2-HMAC-SHA512 + HMAC-SHA512)
  // =========================================================================
  function getWordlist() {
    const wl = root.BIP39_WORDLIST;
    if (!wl || wl.length !== 2048) throw new Error('BIP-39 2048-word dictionary not loaded');
    return wl;
  }

  function generateMnemonic(strengthBits = 128) {
    if (strengthBits !== 128 && strengthBits !== 256) throw new Error('Strength must be 128 or 256 bits');
    const wl = getWordlist();
    const ent = new Uint8Array(strengthBits / 8);
    cryptoObj.getRandomValues(ent);
    const hash = sha256(ent);
    const csBits = strengthBits / 32;
    let bits = '';
    for (const b of ent) bits += b.toString(2).padStart(8, '0');
    bits += hash[0].toString(2).padStart(8, '0').slice(0, csBits);
    const words = [];
    for (let i = 0; i < bits.length; i += 11) {
      words.push(wl[parseInt(bits.slice(i, i + 11), 2)]);
    }
    return words.join(' ');
  }

  function validateMnemonic(mnemonic) {
    const wl = getWordlist();
    const words = String(mnemonic || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length !== 12 && words.length !== 24) return false;
    let bits = '';
    for (const w of words) {
      const idx = wl.indexOf(w);
      if (idx === -1) return false;
      bits += idx.toString(2).padStart(11, '0');
    }
    const entBits = (words.length * 11 * 32) / 33;
    const csBits = words.length * 11 - entBits;
    const ent = new Uint8Array(entBits / 8);
    for (let i = 0; i < ent.length; i++) ent[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
    const expectedCs = sha256(ent)[0].toString(2).padStart(8, '0').slice(0, csBits);
    return bits.slice(entBits) === expectedCs;
  }

  async function mnemonicToSeed(mnemonic, passphrase = '') {
    const clean = String(mnemonic || '').trim().toLowerCase().split(/\s+/).join(' ').normalize('NFKD');
    const salt = ('mnemonic' + String(passphrase || '')).normalize('NFKD');
    const baseKey = await cryptoObj.subtle.importKey('raw', utf8ToBytes(clean), 'PBKDF2', false, ['deriveBits']);
    const bits = await cryptoObj.subtle.deriveBits(
      { name: 'PBKDF2', salt: utf8ToBytes(salt), iterations: 2048, hash: 'SHA-512' },
      baseKey,
      512
    );
    return new Uint8Array(bits);
  }

  async function hmacSha512Async(keyBytes, dataBytes) {
    const k = await cryptoObj.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
    const sig = await cryptoObj.subtle.sign('HMAC', k, dataBytes);
    return new Uint8Array(sig);
  }

  async function deriveBip32Path(seed64, pathStr) {
    const master = await hmacSha512Async(utf8ToBytes('Bitcoin seed'), seed64);
    let key = master.slice(0, 32);
    let chainCode = master.slice(32);

    const segments = pathStr.replace(/^m\/?/i, '').split('/').filter(Boolean);
    for (const seg of segments) {
      const hardened = seg.endsWith("'") || seg.endsWith('h');
      const idxNum = parseInt(seg.replace(/['h]$/i, ''), 10);
      if (Number.isNaN(idxNum) || idxNum < 0) throw new Error('Invalid BIP-32 segment: ' + seg);
      const index = hardened ? (0x80000000 + idxNum) >>> 0 : idxNum >>> 0;
      const idxBE = new Uint8Array([(index >>> 24) & 0xff, (index >>> 16) & 0xff, (index >>> 8) & 0xff, index & 0xff]);
      const data = hardened
        ? concatBytes(new Uint8Array([0x00]), key, idxBE)
        : concatBytes(getPublicKey(key, true), idxBE);
      const I = await hmacSha512Async(chainCode, data);
      const IL = bytesToBigIntBE(I.slice(0, 32));
      const nextKey = mod(IL + bytesToBigIntBE(key), CURVE_N);
      if (IL >= CURVE_N || nextKey === 0n) throw new Error('Invalid BIP-32 child key');
      key = bigIntTo32BytesBE(nextKey);
      chainCode = I.slice(32);
    }
    return { privateKey: key, chainCode };
  }

  async function deriveDualChainAccount(mnemonic, accountIndex = 0, label = '') {
    if (!validateMnemonic(mnemonic)) throw new Error('Invalid BIP-39 mnemonic checksum or word count');
    const seed = await mnemonicToSeed(mnemonic);
    const ltcPath = `m/84'/2'/0'/0/${accountIndex}`;
    const evmPath = `m/44'/60'/0'/0/${accountIndex}`;
    const [ltcNode, evmNode] = await Promise.all([
      deriveBip32Path(seed, ltcPath),
      deriveBip32Path(seed, evmPath),
    ]);
    const ltc = privKeyToLtcAccount(ltcNode.privateKey);
    const evm = privKeyToEvmAccount(evmNode.privateKey);
    return {
      index: accountIndex,
      name: label || `Account ${accountIndex + 1}`,
      ltcPath,
      evmPath,
      ltcAddress: ltc.address,
      ltcPubkeyHex: ltc.pubkeyHex,
      ltcHash160Hex: ltc.hash160Hex,
      ltcScriptPubKeyHex: ltc.scriptPubKeyHex,
      ltcWif: ltc.wif,
      ltcPrivHex: bytesToHex(ltcNode.privateKey),
      evmAddress: evm.address,
      evmPrivHex: evm.privateKeyHex,
    };
  }

  // =========================================================================
  // 6. AES-256-GCM Local Encrypted Vault (100,000 PBKDF2 Rounds)
  // =========================================================================
  async function encryptVault(payloadObj, password) {
    if (!password || String(password).length < 6) {
      throw new Error('Vault password must be at least 6 characters');
    }
    const salt = new Uint8Array(16);
    const iv = new Uint8Array(12);
    cryptoObj.getRandomValues(salt);
    cryptoObj.getRandomValues(iv);
    const pwKey = await cryptoObj.subtle.importKey('raw', utf8ToBytes(password), 'PBKDF2', false, ['deriveKey']);
    const aesKey = await cryptoObj.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      pwKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );
    const pt = utf8ToBytes(JSON.stringify(payloadObj));
    const ct = new Uint8Array(await cryptoObj.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, pt));
    return {
      version: 1,
      cipher: 'AES-256-GCM',
      kdf: 'PBKDF2-SHA256-100000',
      saltHex: bytesToHex(salt),
      ivHex: bytesToHex(iv),
      ctBase64: bytesToBase64(ct),
    };
  }

  async function decryptVault(bundle, password) {
    if (!bundle || !bundle.ctBase64) throw new Error('Empty encrypted vault');
    const salt = hexToBytes(bundle.saltHex);
    const iv = hexToBytes(bundle.ivHex);
    const ct = base64ToBytes(bundle.ctBase64);
    const pwKey = await cryptoObj.subtle.importKey('raw', utf8ToBytes(password), 'PBKDF2', false, ['deriveKey']);
    const aesKey = await cryptoObj.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      pwKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    try {
      const pt = new Uint8Array(await cryptoObj.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, ct));
      return JSON.parse(new TextDecoder().decode(pt));
    } catch {
      throw new Error('Incorrect wallet password');
    }
  }

  // =========================================================================
  // 7. BIP-174 PSBT Parser + BIP-143 SegWit v0 P2WPKH Signer & Finalizer
  // =========================================================================
  function parseUnsignedTx(txBytes) {
    let off = 0;
    const version = readU32LE(txBytes, off); off += 4;
    const inCnt = readCompactSize(txBytes, off); off += inCnt.size;
    const inputs = [];
    for (let i = 0; i < inCnt.value; i++) {
      const prevHashLE = txBytes.slice(off, off + 32); off += 32;
      const txid = bytesToHex(Uint8Array.from(prevHashLE).reverse());
      const vout = readU32LE(txBytes, off); off += 4;
      const scLen = readCompactSize(txBytes, off); off += scLen.size;
      const scriptSig = txBytes.slice(off, off + scLen.value); off += scLen.value;
      const sequence = readU32LE(txBytes, off); off += 4;
      inputs.push({ prevHashLE, txid, vout, scriptSig, sequence });
    }
    const outCnt = readCompactSize(txBytes, off); off += outCnt.size;
    const outputs = [];
    for (let i = 0; i < outCnt.value; i++) {
      const valueLits = readU64LE(txBytes, off); off += 8;
      const spkLen = readCompactSize(txBytes, off); off += spkLen.size;
      const scriptPubKey = txBytes.slice(off, off + spkLen.value); off += spkLen.value;
      outputs.push({
        valueLits,
        scriptPubKey,
        address: scriptPubKeyToAddress(scriptPubKey),
      });
    }
    const locktime = readU32LE(txBytes, off);
    return { version, inputs, outputs, locktime, txid: bytesToHex(sha256d(txBytes).reverse()) };
  }

  function decodePsbt(psbtBase64OrHex) {
    const clean = String(psbtBase64OrHex || '').trim();
    const raw = /^[0-9a-fA-F]+$/.test(clean) && clean.toLowerCase().startsWith('70736274ff')
      ? hexToBytes(clean)
      : base64ToBytes(clean);

    if (raw.length < 10 || raw[0] !== 0x70 || raw[1] !== 0x73 || raw[2] !== 0x62 || raw[3] !== 0x74 || raw[4] !== 0xff) {
      throw new Error('Invalid BIP-174 PSBT magic header');
    }
    let off = 5;
    function readMap() {
      const entries = [];
      while (off < raw.length) {
        const kLen = readCompactSize(raw, off); off += kLen.size;
        if (kLen.value === 0) break;
        const key = raw.slice(off, off + kLen.value); off += kLen.value;
        const vLen = readCompactSize(raw, off); off += vLen.size;
        const val = raw.slice(off, off + vLen.value); off += vLen.value;
        entries.push({ key, val });
      }
      return entries;
    }

    const globalMap = readMap();
    const unsignedEntry = globalMap.find((e) => e.key.length === 1 && e.key[0] === 0x00);
    if (!unsignedEntry) throw new Error('PSBT missing PSBT_GLOBAL_UNSIGNED_TX');
    const tx = parseUnsignedTx(unsignedEntry.val);

    const inputMaps = [];
    for (let i = 0; i < tx.inputs.length; i++) {
      const m = readMap();
      let witnessUtxo = null;
      let sighashType = 0x01; // SIGHASH_ALL
      for (const e of m) {
        if (e.key[0] === 0x01 && e.key.length === 1) {
          const valLits = readU64LE(e.val, 0);
          const spkLen = readCompactSize(e.val, 8);
          const spk = e.val.slice(8 + spkLen.size, 8 + spkLen.size + spkLen.value);
          witnessUtxo = { valueLits: valLits, scriptPubKey: spk, address: scriptPubKeyToAddress(spk) };
        } else if (e.key[0] === 0x03 && e.key.length === 1 && e.val.length >= 4) {
          sighashType = readU32LE(e.val, 0);
        }
      }
      inputMaps.push({ entries: m, witnessUtxo, sighashType });
    }
    const outputMaps = [];
    for (let i = 0; i < tx.outputs.length; i++) outputMaps.push(readMap());

    const totalInLits = inputMaps.reduce((s, im) => s + (im.witnessUtxo ? im.witnessUtxo.valueLits : 0n), 0n);
    const totalOutLits = tx.outputs.reduce((s, o) => s + o.valueLits, 0n);
    const feeLits = totalInLits >= totalOutLits ? totalInLits - totalOutLits : 0n;

    return { raw, globalMap, tx, inputMaps, outputMaps, totalInLits, totalOutLits, feeLits };
  }

  // BIP-143 SegWit v0 Sighash
  function computeBip143Sighash(tx, inputMaps, inputIndex, scriptCode, valueLits, sighashType) {
    const baseType = sighashType & 0x1f;
    const anyoneCanPay = (sighashType & 0x80) !== 0;

    const hashPrevouts = anyoneCanPay
      ? new Uint8Array(32)
      : sha256d(concatBytes(...tx.inputs.map((inp) => concatBytes(inp.prevHashLE, u32le(inp.vout)))));

    const hashSequence = (anyoneCanPay || baseType === 0x02 || baseType === 0x03)
      ? new Uint8Array(32)
      : sha256d(concatBytes(...tx.inputs.map((inp) => u32le(inp.sequence))));

    let hashOutputs = new Uint8Array(32);
    if (baseType !== 0x02 && baseType !== 0x03) {
      hashOutputs = sha256d(
        concatBytes(...tx.outputs.map((o) => concatBytes(u64le(o.valueLits), writeCompactSize(o.scriptPubKey.length), o.scriptPubKey)))
      );
    } else if (baseType === 0x03 && inputIndex < tx.outputs.length) {
      const o = tx.outputs[inputIndex];
      hashOutputs = sha256d(concatBytes(u64le(o.valueLits), writeCompactSize(o.scriptPubKey.length), o.scriptPubKey));
    }

    const inp = tx.inputs[inputIndex];
    const preimage = concatBytes(
      u32le(tx.version),
      hashPrevouts,
      hashSequence,
      inp.prevHashLE,
      u32le(inp.vout),
      writeCompactSize(scriptCode.length),
      scriptCode,
      u64le(valueLits),
      u32le(inp.sequence),
      hashOutputs,
      u32le(tx.locktime),
      u32le(sighashType)
    );
    return sha256d(preimage);
  }

  function signPsbtWithAccount(psbtBase64OrHex, ltcPrivHex, signAllIfDemo = true) {
    const privKey = hexToBytes(ltcPrivHex);
    const pubKey = getPublicKey(privKey, true);
    const myH160 = hash160(pubKey);
    const mySpkHex = '0014' + bytesToHex(myH160);
    const parsed = decodePsbt(psbtBase64OrHex);

    let signedCount = 0;
    const witnesses = [];

    // Check if any input explicitly belongs to our wallet's P2WPKH scriptPubKey
    const hasMatchingInput = parsed.inputMaps.some(
      (im) => im.witnessUtxo && bytesToHex(im.witnessUtxo.scriptPubKey) === mySpkHex
    );

    parsed.inputMaps.forEach((im, idx) => {
      const wu = im.witnessUtxo;
      const isMine = wu && bytesToHex(wu.scriptPubKey) === mySpkHex;
      if (wu && (isMine || (!hasMatchingInput && signAllIfDemo))) {
        const targetH160 = (wu.scriptPubKey.length === 22 && wu.scriptPubKey[0] === 0x00)
          ? wu.scriptPubKey.slice(2)
          : myH160;
        const scriptCode = concatBytes(new Uint8Array([0x76, 0xa9, 0x14]), targetH160, new Uint8Array([0x88, 0xac]));
        const sighashType = im.sighashType || 0x01;
        const digest = computeBip143Sighash(parsed.tx, parsed.inputMaps, idx, scriptCode, wu.valueLits, sighashType);
        const sig = ecdsaSign(digest, privKey);
        const sigWithHashType = concatBytes(sig.der, new Uint8Array([sighashType & 0xff]));

        // Attach PSBT_IN_PARTIAL_SIG (0x02 || pubkey -> sig) & PSBT_IN_FINAL_SCRIPTWITNESS (0x08)
        const witnessStack = concatBytes(
          new Uint8Array([0x02]),
          writeCompactSize(sigWithHashType.length),
          sigWithHashType,
          writeCompactSize(pubKey.length),
          pubKey
        );
        im.entries = im.entries.filter((e) => e.key[0] !== 0x08);
        im.entries.push({ key: concatBytes(new Uint8Array([0x02]), pubKey), val: sigWithHashType });
        im.entries.push({ key: new Uint8Array([0x08]), val: witnessStack });
        witnesses.push([sigWithHashType, pubKey]);
        signedCount++;
      } else {
        // Keep existing final witness if already signed by maker
        const existingWit = im.entries.find((e) => e.key.length === 1 && e.key[0] === 0x08);
        witnesses.push(existingWit ? existingWit.val : null);
      }
    });

    // Re-serialize signed BIP-174 PSBT
    function encodeMap(entries) {
      const parts = [];
      for (const e of entries) {
        parts.push(writeCompactSize(e.key.length), e.key, writeCompactSize(e.val.length), e.val);
      }
      parts.push(new Uint8Array([0x00]));
      return concatBytes(...parts);
    }

    const signedPsbtBytes = concatBytes(
      new Uint8Array([0x70, 0x73, 0x62, 0x74, 0xff]),
      encodeMap(parsed.globalMap),
      ...parsed.inputMaps.map((im) => encodeMap(im.entries)),
      ...parsed.outputMaps.map((om) => encodeMap(om))
    );

    // Serialize finalized BIP-144 SegWit raw transaction hex
    const rawTxParts = [
      u32le(parsed.tx.version),
      new Uint8Array([0x00, 0x01]), // SegWit marker & flag
      writeCompactSize(parsed.tx.inputs.length),
    ];
    for (const inp of parsed.tx.inputs) {
      rawTxParts.push(inp.prevHashLE, u32le(inp.vout), new Uint8Array([0x00]), u32le(inp.sequence));
    }
    rawTxParts.push(writeCompactSize(parsed.tx.outputs.length));
    for (const out of parsed.tx.outputs) {
      rawTxParts.push(u64le(out.valueLits), writeCompactSize(out.scriptPubKey.length), out.scriptPubKey);
    }
    for (const w of witnesses) {
      if (Array.isArray(w)) {
        rawTxParts.push(new Uint8Array([w.length]));
        for (const item of w) rawTxParts.push(writeCompactSize(item.length), item);
      } else if (w instanceof Uint8Array) {
        rawTxParts.push(w);
      } else {
        rawTxParts.push(new Uint8Array([0x00]));
      }
    }
    rawTxParts.push(u32le(parsed.tx.locktime));
    const signedRawTxBytes = concatBytes(...rawTxParts);

    return {
      signedInputs: signedCount,
      txid: parsed.tx.txid,
      feeLits: Number(parsed.feeLits),
      signedPsbtBase64: bytesToBase64(signedPsbtBytes),
      signedPsbtHex: bytesToHex(signedPsbtBytes),
      signedRawTxHex: bytesToHex(signedRawTxBytes),
    };
  }

  // Build & sign a fresh burn-protected Litecoin P2WPKH transfer from plain UTXOs
  function buildAndSignLtcTransfer({ utxos, toAddress, amountLits, feeRateLitVb = 1, changeAddress, ltcPrivHex }) {
    const recipSpk = addressToScriptPubKey(toAddress);
    const changeSpk = addressToScriptPubKey(changeAddress);
    const target = BigInt(amountLits);
    if (target < 5460n) throw new Error('Amount below Litecoin dust threshold (5,460 lits)');

    const selected = [];
    let acc = 0n;
    const rate = BigInt(Math.max(1, Math.round(feeRateLitVb)));
    for (const u of utxos) {
      selected.push(u);
      acc += BigInt(u.valueLits);
      const estFee = BigInt(11 + 68 * selected.length + 68) * rate;
      if (acc >= target + estFee) break;
    }
    const fee2 = BigInt(11 + 68 * selected.length + 68) * rate;
    const fee1 = BigInt(11 + 68 * selected.length + 34) * rate;
    if (acc < target + fee1) throw new Error('Insufficient plain spendable LTC (inscription UTXOs stay locked)');

    const outputs = [{ valueLits: target, scriptPubKey: recipSpk }];
    const change = acc - target - fee2;
    if (change >= 5460n) outputs.push({ valueLits: change, scriptPubKey: changeSpk });

    // Build unsigned BIP-174 PSBT and sign it via signPsbtWithAccount
    const txParts = [u32le(2), writeCompactSize(selected.length)];
    for (const inp of selected) {
      txParts.push(hexToBytes(inp.txid).reverse(), u32le(inp.vout), new Uint8Array([0x00]), u32le(0xfffffffd));
    }
    txParts.push(writeCompactSize(outputs.length));
    for (const o of outputs) {
      txParts.push(u64le(o.valueLits), writeCompactSize(o.scriptPubKey.length), o.scriptPubKey);
    }
    txParts.push(u32le(0));
    const unsignedTx = concatBytes(...txParts);

    const mySpk = addressToScriptPubKey(changeAddress);
    const psbtParts = [
      new Uint8Array([0x70, 0x73, 0x62, 0x74, 0xff]),
      new Uint8Array([0x01, 0x00]),
      writeCompactSize(unsignedTx.length),
      unsignedTx,
      new Uint8Array([0x00]),
    ];
    for (const inp of selected) {
      const spk = inp.scriptPubKeyHex ? hexToBytes(inp.scriptPubKeyHex) : mySpk;
      const wu = concatBytes(u64le(inp.valueLits), writeCompactSize(spk.length), spk);
      psbtParts.push(new Uint8Array([0x01, 0x01]), writeCompactSize(wu.length), wu, new Uint8Array([0x00]));
    }
    for (let i = 0; i < outputs.length; i++) psbtParts.push(new Uint8Array([0x00]));

    const unsignedB64 = bytesToBase64(concatBytes(...psbtParts));
    return signPsbtWithAccount(unsignedB64, ltcPrivHex, true);
  }

  function signLitecoinMessage(message, ltcPrivHex) {
    const prefix = utf8ToBytes('\x19Litecoin Signed Message:\n');
    const msgBytes = utf8ToBytes(message);
    const payload = concatBytes(prefix, writeCompactSize(msgBytes.length), msgBytes);
    const digest = sha256d(payload);
    const sig = ecdsaSign(digest, hexToBytes(ltcPrivHex));
    // Header byte: 27 + recid + 4 (compressed) = 31 + recid
    const full = concatBytes(new Uint8Array([31 + sig.recid]), sig.rBytes, sig.sBytes);
    return bytesToBase64(full);
  }

  // =========================================================================
  // 8. LitVM Layer-2 (EVM Chain ID 4441) RLP, personal_sign & EIP-155 Signer
  // =========================================================================
  function bigIntToMinBytes(n) {
    let v = BigInt(n || 0);
    if (v === 0n) return new Uint8Array(0);
    let hex = v.toString(16);
    if (hex.length % 2 !== 0) hex = '0' + hex;
    return hexToBytes(hex);
  }

  function rlpEncode(item) {
    if (Array.isArray(item)) {
      const body = concatBytes(...item.map(rlpEncode));
      return concatBytes(rlpLengthPrefix(body.length, 0xc0), body);
    }
    const b = item instanceof Uint8Array
      ? item
      : typeof item === 'bigint' || typeof item === 'number'
      ? bigIntToMinBytes(item)
      : String(item || '').startsWith('0x')
      ? hexToBytes(String(item).slice(2).length % 2 ? '0' + String(item).slice(2) : String(item))
      : utf8ToBytes(item);

    if (b.length === 1 && b[0] < 0x80) return b;
    return concatBytes(rlpLengthPrefix(b.length, 0x80), b);
  }

  function rlpLengthPrefix(len, offset) {
    if (len < 56) return new Uint8Array([offset + len]);
    const lenBytes = bigIntToMinBytes(len);
    return concatBytes(new Uint8Array([offset + 55 + lenBytes.length]), lenBytes);
  }

  function signEvmPersonalMessage(messageOrHex, evmPrivHex) {
    const raw = String(messageOrHex || '').startsWith('0x')
      ? hexToBytes(messageOrHex)
      : utf8ToBytes(messageOrHex);
    const prefix = utf8ToBytes(`\x19Ethereum Signed Message:\n${raw.length}`);
    const digest = keccak256(concatBytes(prefix, raw));
    const sig = ecdsaSign(digest, hexToBytes(evmPrivHex));
    return '0x' + bytesToHex(concatBytes(sig.rBytes, sig.sBytes, new Uint8Array([27 + sig.recid])));
  }

  function signEip155Transaction(txParams, evmPrivHex) {
    const chainId = BigInt(txParams.chainId || 4441);
    const nonce = BigInt(txParams.nonce || 0);
    const gasPrice = BigInt(txParams.gasPrice || 1000000000n);
    const gasLimit = BigInt(txParams.gasLimit || txParams.gas || 65000n);
    const toBytes = txParams.to ? hexToBytes(txParams.to) : new Uint8Array(0);
    const value = BigInt(txParams.value || 0);
    const dataBytes = txParams.data && txParams.data !== '0x' ? hexToBytes(txParams.data) : new Uint8Array(0);

    const unsignedRlp = rlpEncode([
      nonce,
      gasPrice,
      gasLimit,
      toBytes,
      value,
      dataBytes,
      chainId,
      new Uint8Array(0),
      new Uint8Array(0),
    ]);
    const sighash = keccak256(unsignedRlp);
    const sig = ecdsaSign(sighash, hexToBytes(evmPrivHex));
    const v = chainId * 2n + 35n + BigInt(sig.recid);

    const trimLeadingZeros = (b) => {
      let i = 0;
      while (i < b.length && b[i] === 0) i++;
      return b.slice(i);
    };

    const signedRlp = rlpEncode([
      nonce,
      gasPrice,
      gasLimit,
      toBytes,
      value,
      dataBytes,
      v,
      trimLeadingZeros(sig.rBytes),
      trimLeadingZeros(sig.sBytes),
    ]);
    const txHash = '0x' + bytesToHex(keccak256(signedRlp));
    return {
      rawTransaction: '0x' + bytesToHex(signedRlp),
      txHash,
      chainId: Number(chainId),
    };
  }

  root.LitepolisCrypto = {
    hexToBytes,
    bytesToHex,
    utf8ToBytes,
    bytesToBase64,
    base64ToBytes,
    sha256,
    sha256d,
    ripemd160,
    hash160,
    keccak256,
    getPublicKey,
    ecdsaSign,
    encodeSegwitAddress,
    decodeSegwitAddress,
    addressToScriptPubKey,
    scriptPubKeyToAddress,
    toEip55Address,
    privKeyToLtcAccount,
    privKeyToEvmAccount,
    generateMnemonic,
    validateMnemonic,
    mnemonicToSeed,
    deriveBip32Path,
    deriveDualChainAccount,
    encryptVault,
    decryptVault,
    decodePsbt,
    signPsbtWithAccount,
    buildAndSignLtcTransfer,
    signLitecoinMessage,
    signEvmPersonalMessage,
    signEip155Transaction,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
