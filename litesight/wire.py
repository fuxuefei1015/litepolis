"""Zero-dependency Litecoin raw block, MWEB/HogEx, BLAKE3, Scrypt PoW & BIP-341 Taproot wire verifier."""
import hashlib
import struct

from .config import ConsensusError, require, sha256d

MAX_BLOCK_BYTES = 16 * 1024 * 1024
MAX_TX_BYTES = 4 * 1024 * 1024
MAX_BLOCK_TX = 25_000
MAX_IO_COUNT = 65_536
MAX_WITNESS_ITEMS = 16_384
MAX_MWEB_ITEMS = 65_536

WITNESS_COMMIT_PREFIX = bytes.fromhex('6a24aa21a9ed')
HOGEX_PREFIX = b'\x58\x20'

# secp256k1 parameters for BIP-341 Taproot script-path commitment verification
_SECP_P = 2**256 - 2**32 - 977
_SECP_N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
_SECP_G = (
    0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798,
    0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8,
)

# Official BLAKE3-256 constants (single-chunk <= 1024 bytes for MWEB header hashing)
_B3_IV = (
    0x6A09E667, 0xBB67AE85, 0x3C6EF372, 0xA54FF53A,
    0x510E527F, 0x9B05688C, 0x1F83D9AB, 0x5BE0CD19,
)
_B3_PERM = (2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8)
_MASK32 = 0xFFFFFFFF


class IncompleteMWEBError(ConsensusError):
    def __init__(self, message, *, details):
        super().__init__(message)
        self.details = details


class ByteReader:
    """Bounds-checked binary reader with canonical CompactSize and Bitcoin VarInt decoding."""

    def __init__(self, data):
        require(isinstance(data, (bytes, bytearray)), 'binary bytes required')
        self.data = bytes(data)
        self.pos = 0

    def take(self, n):
        require(n >= 0 and self.pos + n <= len(self.data), 'truncated binary input')
        out = self.data[self.pos:self.pos + n]
        self.pos += n
        return out

    def uint(self, width):
        return int.from_bytes(self.take(width), 'little')

    def compact(self):
        first = self.take(1)[0]
        if first < 253:
            return first
        width, floor = {253: (2, 253), 254: (4, 0x10000), 255: (8, 0x100000000)}[first]
        val = self.uint(width)
        require(val >= floor, 'nonminimal CompactSize')
        return val

    def blob(self, limit):
        size = self.compact()
        require(size <= limit, 'oversized binary field')
        return self.take(size)

    def varint(self):
        n = 0
        for _ in range(10):
            ch = self.take(1)[0]
            require(n <= ((1 << 64) - 1) >> 7, 'varint overflow')
            n = (n << 7) | (ch & 0x7F)
            if ch & 0x80:
                n += 1
            else:
                return n
        raise ConsensusError('unterminated varint')

    def end(self):
        require(self.pos == len(self.data), 'unexpected trailing bytes')


def encode_varint(n):
    require(type(n) is int and 0 <= n < (1 << 64), 'invalid varint value')
    out = bytearray()
    i = 0
    while True:
        out.append((n & 0x7F) | (0x80 if i else 0x00))
        if n <= 0x7F:
            break
        n = (n >> 7) - 1
        i += 1
    out.reverse()
    return bytes(out)


def merkle_root(hashes):
    level = list(hashes)
    require(bool(level), 'empty merkle tree')
    while len(level) > 1:
        if len(level) > 1 and len(level) % 2 == 0 and level[-1] == level[-2]:
            raise ConsensusError('CVE-2012-2459 mutated merkle level')
        if len(level) % 2 == 1:
            level.append(level[-1])
        level = [sha256d(level[i] + level[i + 1]) for i in range(0, len(level), 2)]
    return level[0]


def _rotr32(x, n):
    return ((x >> n) | ((x << (32 - n)) & _MASK32)) & _MASK32


def _b3_g(s, a, b, c, d, mx, my):
    s[a] = (s[a] + s[b] + mx) & _MASK32
    s[d] = _rotr32(s[d] ^ s[a], 16)
    s[c] = (s[c] + s[d]) & _MASK32
    s[b] = _rotr32(s[b] ^ s[c], 12)
    s[a] = (s[a] + s[b] + my) & _MASK32
    s[d] = _rotr32(s[d] ^ s[a], 8)
    s[c] = (s[c] + s[d]) & _MASK32
    s[b] = _rotr32(s[b] ^ s[c], 7)


def _b3_compress(cv, block_bytes, counter, block_len, flags):
    m = list(struct.unpack('<16I', block_bytes))
    s = [
        cv[0], cv[1], cv[2], cv[3], cv[4], cv[5], cv[6], cv[7],
        _B3_IV[0], _B3_IV[1], _B3_IV[2], _B3_IV[3],
        counter & _MASK32, (counter >> 32) & _MASK32, block_len, flags,
    ]
    for r in range(7):
        _b3_g(s, 0, 4, 8, 12, m[0], m[1])
        _b3_g(s, 1, 5, 9, 13, m[2], m[3])
        _b3_g(s, 2, 6, 10, 14, m[4], m[5])
        _b3_g(s, 3, 7, 11, 15, m[6], m[7])
        _b3_g(s, 0, 5, 10, 15, m[8], m[9])
        _b3_g(s, 1, 6, 11, 12, m[10], m[11])
        _b3_g(s, 2, 7, 8, 13, m[12], m[13])
        _b3_g(s, 3, 4, 9, 14, m[14], m[15])
        if r < 6:
            m = [m[p] for p in _B3_PERM]
    return tuple((s[i] ^ s[i + 8]) & _MASK32 for i in range(8))


def blake3_256(data):
    require(isinstance(data, (bytes, bytearray)) and len(data) <= 1024, 'blake3 single-chunk limit')
    data = bytes(data)
    cv = _B3_IV
    if not data:
        return struct.pack('<8I', *_b3_compress(cv, bytes(64), 0, 0, 1 | 2 | 8))
    n_blocks = (len(data) + 63) // 64
    for idx in range(n_blocks):
        chunk = data[idx * 64:(idx + 1) * 64]
        flags = (1 if idx == 0 else 0) | ((2 | 8) if idx == n_blocks - 1 else 0)
        cv = _b3_compress(cv, chunk + bytes(64 - len(chunk)), 0, len(chunk), flags)
    return struct.pack('<8I', *cv)


def verify_scrypt_pow(header):
    require(isinstance(header, bytes) and len(header) == 80, 'header must be 80 bytes')
    bits = int.from_bytes(header[72:76], 'little')
    exp = bits >> 24
    mantissa = bits & 0x007FFFFF
    require(3 <= exp <= 32 and not (bits & 0x00800000) and mantissa > 0, 'invalid compact nBits')
    target = mantissa << (8 * (exp - 3))
    work = hashlib.scrypt(header, salt=header, n=1024, r=1, p=1, dklen=32)
    return int.from_bytes(work, 'little') <= target, work[::-1].hex()


def verify_taproot_commitment(script, control, prevout_spk):
    """Verify BIP-341 script-path Taproot commitment against a P2TR prevout (`0x51 0x20 <32-byte Q>`)."""
    require(len(prevout_spk) == 34 and prevout_spk[:2] == b'\x51\x20', 'prevout is not P2TR')
    require(33 <= len(control) <= 33 + 32 * 128 and (len(control) - 33) % 32 == 0 and control[0] in (0xC0, 0xC1), 'bad control block')

    def tagged(tag, payload):
        th = hashlib.sha256(tag.encode('ascii')).digest()
        return hashlib.sha256(th + th + payload).digest()

    def pt_add(a, b):
        if a is None:
            return b
        if b is None:
            return a
        x, y = a
        u, v = b
        if x == u and (y + v) % _SECP_P == 0:
            return None
        lam = ((3 * x * x) * pow(2 * y, -1, _SECP_P) if x == u else (v - y) * pow((u - x) % _SECP_P, -1, _SECP_P)) % _SECP_P
        rx = (lam * lam - x - u) % _SECP_P
        return rx, (lam * (x - rx) - y) % _SECP_P

    def pt_mul(k):
        p = _SECP_G
        out = None
        while k:
            if k & 1:
                out = pt_add(out, p)
            p = pt_add(p, p)
            k >>= 1
        return out

    internal = control[1:33]
    ix = int.from_bytes(internal, 'big')
    require(0 <= ix < _SECP_P, 'internal key out of range')
    rhs = (ix * ix * ix + 7) % _SECP_P
    iy = pow(rhs, (_SECP_P + 1) // 4, _SECP_P)
    require((iy * iy) % _SECP_P == rhs, 'internal key not on secp256k1')
    point = (ix, iy if iy % 2 == 0 else _SECP_P - iy)

    slen = len(script)
    csize = bytes([slen]) if slen < 253 else (b'\xfd' + slen.to_bytes(2, 'little') if slen <= 0xFFFF else b'\xfe' + slen.to_bytes(4, 'little'))
    leaf = tagged('TapLeaf', bytes([control[0] & 0xFE]) + csize + script)
    root = leaf
    for off in range(33, len(control), 32):
        root = tagged('TapBranch', b''.join(sorted((root, control[off:off + 32]))))
    tweak = int.from_bytes(tagged('TapTweak', internal + root), 'big')
    require(tweak < _SECP_N, 'TapTweak overflow')
    q = pt_add(point, pt_mul(tweak))
    require(q is not None, 'tweaked point at infinity')
    expected_spk = b'\x51\x20' + q[0].to_bytes(32, 'big')
    require(expected_spk == prevout_spk and (q[1] & 1) == (control[0] & 1), 'Taproot commitment mismatch')
    return leaf.hex()


def read_transaction(r, *, allow_mweb=True):
    start = r.pos
    version = r.take(4)
    has_marker = r.data[r.pos:r.pos + 1] == b'\x00'
    flag = 0
    if has_marker:
        flag = r.take(2)[1]
        require(flag != 0 and (flag & ~0x09) == 0, 'unexpected witness or MWEB flags')
        if flag & 0x08:
            require(allow_mweb, 'MWEB flag disallowed')
    has_witness = bool(flag & 0x01)
    has_mweb = bool(flag & 0x08)

    body_start = r.pos
    vin_count = r.compact()
    require(1 <= vin_count <= MAX_IO_COUNT, 'invalid input count')
    inputs = []
    scriptsigs = []
    for _ in range(vin_count):
        prev = r.take(32)
        vout = r.uint(4)
        scriptsigs.append(r.blob(MAX_TX_BYTES))
        r.take(4)
        inputs.append((prev, vout))
    coinbase = inputs == [(bytes(32), 0xFFFFFFFF)]
    require(coinbase or all(p != bytes(32) and idx != 0xFFFFFFFF for p, idx in inputs), 'invalid null input')

    vout_count = r.compact()
    require(1 <= vout_count <= MAX_IO_COUNT, 'invalid output count')
    outputs = []
    output_values = []
    for _ in range(vout_count):
        output_values.append(r.uint(8))
        outputs.append(r.blob(MAX_TX_BYTES))
    body_end = r.pos

    wit_start = r.pos
    stacks = []
    if has_witness:
        for _ in range(vin_count):
            n_items = r.compact()
            require(n_items <= MAX_WITNESS_ITEMS, 'oversized witness stack')
            stacks.append([r.blob(MAX_TX_BYTES) for _ in range(n_items)])
        if not has_mweb:
            require(any(stacks), 'superfluous witness serialization')
    wit_end = r.pos

    if has_mweb:
        presence = r.take(1)[0]
        require(presence == 0, 'confirmed block HogEx must have empty inline mweb_tx')

    locktime = r.take(4)
    size = r.pos - start
    require(size <= MAX_TX_BYTES, 'oversized transaction')

    base_bytes = version + r.data[body_start:body_end] + locktime
    txid = sha256d(base_bytes)
    if has_witness and any(stacks):
        wtxid = sha256d(version + b'\x00\x01' + r.data[body_start:body_end] + r.data[wit_start:wit_end] + locktime)
    else:
        wtxid = txid

    mweb_header_hash = None
    mweb_supply_lits = None
    peg_out_lits = 0
    if has_mweb:
        require(len(outputs) >= 1 and len(outputs[0]) == 34 and outputs[0][:2] == HOGEX_PREFIX, 'invalid HogEx output 0')
        mweb_header_hash = outputs[0][2:34].hex()
        # LIP-0002: HogEx output 0 holds the exact total LTC currently locked in the MWEB extension block!
        mweb_supply_lits = output_values[0]
        peg_out_lits = sum(output_values[1:])

    return {
        'version': int.from_bytes(version, 'little', signed=True),
        'txid': txid,
        'wtxid': wtxid,
        'txid_hex': txid[::-1].hex(),
        'wtxid_hex': wtxid[::-1].hex(),
        'coinbase': coinbase,
        'is_hogex': has_mweb,
        'flag': flag,
        'mweb_header_hash': mweb_header_hash,
        'mweb_supply_lits': mweb_supply_lits,
        'peg_out_lits': peg_out_lits,
        'inputs': inputs,
        'scriptsigs': scriptsigs,
        'outputs': outputs,
        'output_values': output_values,
        'stacks': stacks,
        'size': size,
    }


def _read_mweb_block(r, *, expected_height=None, expected_hash_hex=None):
    presence = r.take(1)[0]
    require(presence == 1, 'expected non-null MWEB extension block')
    h_start = r.pos
    mw_height = r.varint()
    output_root = r.take(32)
    kernel_root = r.take(32)
    leafset_root = r.take(32)
    kernel_offset = r.take(32)
    stealth_offset = r.take(32)
    output_mmr_size = r.varint()
    kernel_mmr_size = r.varint()
    header_bytes = r.data[h_start:r.pos]
    mw_hash = blake3_256(header_bytes).hex()

    if expected_height is not None:
        require(mw_height == expected_height, 'MWEB header height mismatch')
    if expected_hash_hex is not None:
        require(mw_hash == expected_hash_hex, 'MWEB header BLAKE3 hash mismatch against HogEx')

    n_in = r.compact()
    require(n_in <= MAX_MWEB_ITEMS, 'oversized MWEB inputs')
    for _ in range(n_in):
        feat = r.take(1)[0]
        r.take(32 + 33 + 33 + 33)
        if feat & 0x01:
            r.blob(MAX_TX_BYTES)
        r.take(64)

    n_out = r.compact()
    require(n_out <= MAX_MWEB_ITEMS, 'oversized MWEB outputs')
    for _ in range(n_out):
        r.take(33 + 33 + 33)
        mfeat = r.take(1)[0]
        r.take(33 + 1 + 8 + 16)
        if mfeat & 0x02:
            r.blob(MAX_TX_BYTES)
        r.blob(MAX_TX_BYTES)  # rangeproof
        r.take(64)

    n_kern = r.compact()
    require(n_kern <= MAX_MWEB_ITEMS, 'oversized MWEB kernels')
    total_mweb_fees = 0
    for _ in range(n_kern):
        kfeat = r.take(1)[0]
        fee = r.varint() if (kfeat & 0x01) else 0
        total_mweb_fees += fee
        if kfeat & 0x02:
            r.varint()  # pegin
        if kfeat & 0x04:
            n_po = r.compact()
            require(n_po <= MAX_MWEB_ITEMS, 'oversized MWEB pegouts')
            for _ in range(n_po):
                r.varint()
                r.blob(MAX_TX_BYTES)
        if kfeat & 0x08:
            r.varint()  # lock_height
        if kfeat & 0x10:
            r.take(33)
        if kfeat & 0x20:
            r.blob(MAX_TX_BYTES)
        r.take(33 + 64)

    return {
        'hash': mw_hash,
        'height': mw_height,
        'output_root': output_root.hex(),
        'kernel_root': kernel_root.hex(),
        'leafset_root': leafset_root.hex(),
        'kernel_offset': kernel_offset.hex(),
        'stealth_offset': stealth_offset.hex(),
        'output_mmr_size': output_mmr_size,
        'kernel_mmr_size': kernel_mmr_size,
        'inputs_count': n_in,
        'outputs_count': n_out,
        'kernels_count': n_kern,
        'mweb_fees_lits': total_mweb_fees,
    }


def decode_block(raw, height=None, parent=None, *, allow_omitted_mweb=False, verify_pow=False):
    """Decode raw Litecoin block bytes and return (header_fields, txs_list)."""
    require(isinstance(raw, bytes) and 81 <= len(raw) <= MAX_BLOCK_BYTES, 'invalid raw block size')
    r = ByteReader(raw)
    header = r.take(80)
    block_hash = sha256d(header)[::-1].hex()
    prev_hash = header[4:36][::-1].hex()
    if parent is not None:
        require(prev_hash == parent, 'header parent mismatch')
    pow_ok = None
    if verify_pow:
        pow_ok, _ = verify_scrypt_pow(header)
        require(pow_ok, 'Scrypt PoW failed')

    tx_count = r.compact()
    require(1 <= tx_count <= MAX_BLOCK_TX, 'tx count out of bounds')
    txs = []
    seen = set()
    hogex = None
    for idx in range(tx_count):
        tx = read_transaction(r, allow_mweb=True)
        require(tx['coinbase'] == (idx == 0), 'coinbase position mismatch')
        if tx['is_hogex']:
            require(idx == tx_count - 1 and tx_count >= 2, 'HogEx must be final transaction')
            hogex = tx
        require(tx['txid_hex'] not in seen, 'duplicate txid')
        seen.add(tx['txid_hex'])
        txs.append(tx)

    require(merkle_root(t['txid'] for t in txs) == header[36:68], 'tx merkle root mismatch')

    cb = txs[0]
    commits = [s[6:38] for s in cb['outputs'] if len(s) >= 38 and s.startswith(WITNESS_COMMIT_PREFIX)]
    if commits or any(t['stacks'] for t in txs[1:]):
        require(bool(commits), 'missing BIP-141 witness commitment')
        require(len(cb['stacks']) == 1 and len(cb['stacks'][0]) == 1 and len(cb['stacks'][0][0]) == 32, 'bad witness nonce')
        wroot = merkle_root([bytes(32)] + [t['wtxid'] for t in txs[1:]])
        require(sha256d(wroot + cb['stacks'][0][0]) == commits[-1], 'witness commitment mismatch')

    mweb_block = None
    if hogex is None:
        r.end()
        mweb_status = 'NONE'
        mweb_complete = True
    elif r.pos == len(raw):
        mweb_status = 'MWEB_EXTENSION_OMITTED'
        mweb_complete = False
        if not allow_omitted_mweb:
            raise IncompleteMWEBError(
                f'MWEB_EXTENSION_OMITTED at height {height} ({block_hash})',
                details={'block_hash': block_hash, 'height': height, 'mweb_header_hash': hogex['mweb_header_hash']},
            )
    else:
        mweb_block = _read_mweb_block(r, expected_height=height, expected_hash_hex=hogex['mweb_header_hash'])
        r.end()
        mweb_status = 'COMPLETE_MWEB'
        mweb_complete = True

    def le(off):
        return int.from_bytes(header[off:off + 4], 'little')

    return {
        'height': height,
        'hash': block_hash,
        'previousblockhash': prev_hash,
        'merkleroot': header[36:68][::-1].hex(),
        'version': int.from_bytes(header[:4], 'little', signed=True),
        'time': le(68),
        'bits': f'{le(72):08x}',
        'nonce': le(76),
        'tx_count': tx_count,
        'raw_bytes': len(raw),
        'scrypt_pow_verified': pow_ok,
        'has_hogex': hogex is not None,
        'hogex_txid': hogex['txid_hex'] if hogex else None,
        'mweb_header_hash': hogex['mweb_header_hash'] if hogex else None,
        'mweb_supply_lits': hogex['mweb_supply_lits'] if hogex else 0,
        'mweb_peg_out_lits': hogex['peg_out_lits'] if hogex else 0,
        'mweb_status': mweb_status,
        'mweb_complete': mweb_complete,
        'mweb_block': mweb_block,
    }, txs
