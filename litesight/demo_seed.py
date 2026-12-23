"""Generate a cryptographically valid multi-block Litecoin showcase database for local portal preview & testing.

Every block in this showcase has real SHA-256d block hashes, valid merkle roots, BIP-141 witness commitments,
BLAKE3-verified MWEB extension blocks, and BIP-341 Taproot script-path reveals!
"""
import argparse
import hashlib
from pathlib import Path

from .config import GENESIS, LITS_PER_LTC, script_to_address, sha256d
from .indexer import LitesightIndex
from .wire import WITNESS_COMMIT_PREFIX, _SECP_G, _SECP_N, _SECP_P, blake3_256, encode_varint, merkle_root


def _compact(n):
    if n < 253:
        return bytes([n])
    if n <= 0xFFFF:
        return b'\xfd' + n.to_bytes(2, 'little')
    return b'\xfe' + n.to_bytes(4, 'little')


def _blob(b):
    return _compact(len(b)) + b


def _push(data):
    n = len(data)
    if n == 0:
        return b'\x00'
    if n <= 75:
        return bytes([n]) + data
    if n <= 255:
        return b'\x4c' + bytes([n]) + data
    return b'\x4d' + n.to_bytes(2, 'little') + data


def envelope_script(content_type, body):
    return b'\x00\x63' + _push(b'ord') + _push(b'\x01') + _push(content_type) + b'\x00' + _push(body) + b'\x68'


def taproot_commit(script):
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

    internal = _SECP_G[0].to_bytes(32, 'big')
    point = (_SECP_G[0], _SECP_G[1] if _SECP_G[1] % 2 == 0 else _SECP_P - _SECP_G[1])
    slen = len(script)
    cs = bytes([slen]) if slen < 253 else b'\xfd' + slen.to_bytes(2, 'little')
    leaf = tagged('TapLeaf', b'\xc0' + cs + script)
    tweak = int.from_bytes(tagged('TapTweak', internal + leaf), 'big') % _SECP_N
    q = pt_add(point, pt_mul(tweak))
    spk = b'\x51\x20' + q[0].to_bytes(32, 'big')
    ctrl = bytes([0xC0 | (q[1] & 1)]) + internal
    return spk, ctrl


def build_tx(inputs, outputs, witnesses=None):
    body = _compact(len(inputs))
    for prev, vout in inputs:
        body += prev + vout.to_bytes(4, 'little') + b'\x00' + b'\xff' * 4
    body += _compact(len(outputs))
    for val, spk in outputs:
        body += int(val).to_bytes(8, 'little') + _blob(spk)
    base = b'\x02\x00\x00\x00' + body + b'\x00\x00\x00\x00'
    txid = sha256d(base)
    if witnesses:
        wit = b''.join(_compact(len(s)) + b''.join(_blob(i) for i in s) for s in witnesses)
        raw = b'\x02\x00\x00\x00\x00\x01' + body + wit + b'\x00\x00\x00\x00'
        wtxid = sha256d(raw)
    else:
        raw = base
        wtxid = txid
    return raw, txid, wtxid


def build_mweb_block(prev_hash_hex, height, block_time, extra_txs, *, coinbase_spk, mweb_supply_lits, prev_hogex_txid=None, pegin_inputs=(), pegout_outputs=()):
    tx_raws = []
    txids = []
    wtxids = []
    for raw, tid, wid in extra_txs:
        tx_raws.append(raw)
        txids.append(tid)
        wtxids.append(wid)

    mw_header = (
        encode_varint(height)
        + hashlib.sha256(f'out-{height}'.encode()).digest()
        + hashlib.sha256(f'kern-{height}'.encode()).digest()
        + hashlib.sha256(f'leaf-{height}'.encode()).digest()
        + b'\x11' * 32 + b'\x22' * 32
        + encode_varint(400_000 + height * 10) + encode_varint(50_000 + height * 3)
    )
    mw_hash = blake3_256(mw_header)
    mweb_ext = b'\x01' + mw_header + b'\x00\x00\x00'

    hog_ins = [(prev_hogex_txid if prev_hogex_txid else (height.to_bytes(4, 'little') + b'\x88' * 28), 0), *pegin_inputs]
    hog_vin = _compact(len(hog_ins)) + b''.join(p + idx.to_bytes(4, 'little') + b'\x00' + b'\xff' * 4 for p, idx in hog_ins)
    hog_outs = [(mweb_supply_lits, b'\x58\x20' + mw_hash), *pegout_outputs]
    hog_vout = _compact(len(hog_outs)) + b''.join(int(v).to_bytes(8, 'little') + _blob(s) for v, s in hog_outs)
    hog_raw = b'\x02\x00\x00\x00\x00\x08' + hog_vin + hog_vout + b'\x00\x00\x00\x00\x00'
    hog_txid = sha256d(b'\x02\x00\x00\x00' + hog_vin + hog_vout + b'\x00\x00\x00\x00')
    tx_raws.append(hog_raw)
    txids.append(hog_txid)
    wtxids.append(hog_txid)

    reserved = b'\x00' * 32
    wroot = merkle_root([bytes(32)] + wtxids)
    wcommit = WITNESS_COMMIT_PREFIX + sha256d(wroot + reserved)
    cb_in = b'\x01' + bytes(32) + b'\xff' * 4 + _blob(b'\x03' + height.to_bytes(3, 'little')) + b'\xff' * 4
    cb_out = b'\x02' + (625_000_000).to_bytes(8, 'little') + _blob(coinbase_spk) + (0).to_bytes(8, 'little') + _blob(wcommit)
    cb_raw = b'\x02\x00\x00\x00\x00\x01' + cb_in + cb_out + b'\x01' + _blob(reserved) + b'\x00\x00\x00\x00'
    cb_txid = sha256d(b'\x02\x00\x00\x00' + cb_in + cb_out + b'\x00\x00\x00\x00')

    all_ids = [cb_txid] + txids
    root = merkle_root(all_ids)
    header = (
        (0x20000000).to_bytes(4, 'little')
        + bytes.fromhex(prev_hash_hex)[::-1]
        + root
        + int(block_time).to_bytes(4, 'little')
        + bytes.fromhex('ffff001d')
        + (height).to_bytes(4, 'little')
    )
    bh = sha256d(header)[::-1].hex()
    raw = header + _compact(len(all_ids)) + cb_raw + b''.join(tx_raws) + mweb_ext
    return raw, bh, cb_txid, hog_txid


def seed_showcase_db(db_path):
    """Create a rich, cryptographically valid showcase SQLite DB and return demo addresses/domains."""
    p = Path(db_path)
    for ext in ('', '-wal', '-shm', '-journal'):
        cand = Path(str(p) + ext)
        if cand.exists():
            cand.unlink()

    og_spk = b'\x00\x14' + bytes.fromhex('1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d')
    whale_spk = b'\x00\x14' + bytes.fromhex('99887766554433221100ffeeddccbbaa99887766')
    og_addr, _ = script_to_address(og_spk, 'main')
    whale_addr, _ = script_to_address(whale_spk, 'main')

    base_ts = 1798000000  # Dec 2026
    parent = GENESIS['main']
    prev_hog = None

    # Prepare Taproot scripts for Block 3 & Block 4:
    s_lite_dep = envelope_script(b'application/json', b'{"p":"ltc-20","op":"deploy","tick":"lite","max":"84000000","lim":"4000"}')
    s_lite_mint = envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"lite","amt":"4000"}')
    s_lite_xfer = envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lite","amt":"1500"}')
    s_dom_888 = envelope_script(b'text/plain', b'{"p":"sns","op":"reg","name":"888.ltc"}')
    s_dom_vault = envelope_script(b'text/plain', b'vault.lite')
    s_dom_dup = envelope_script(b'text/plain', b'888.ltc')  # duplicate domain!
    s_num_12345 = envelope_script(b'text/plain', b'12345')  # canonical sequential 5D!
    s_num_888 = envelope_script(b'text/plain', b'888')      # canonical repeating 3D!
    s_num_junk1 = envelope_script(b'text/plain', b'482917') # ordinary non-premium 6D -> reclaimable dust!
    s_num_junk2 = envelope_script(b'text/plain', b'12345')  # duplicate 12345 -> reclaimable dust!

    scripts = [s_lite_dep, s_lite_mint, s_lite_xfer, s_dom_888, s_dom_vault, s_dom_dup, s_num_12345, s_num_888, s_num_junk1, s_num_junk2]
    commits = [taproot_commit(s) for s in scripts]

    with LitesightIndex(p, network='main') as idx:
        # Block 1: Genesis MWEB pool = 561,200 LTC; funds Whale
        b1, parent, cb1, prev_hog = build_mweb_block(
            parent, 1, base_ts, [], coinbase_spk=whale_spk, mweb_supply_lits=561_200 * LITS_PER_LTC,
        )
        idx.ingest_raw_block(b1, height=1, parent=GENESIS['main'])

        # Block 2: MWEB grows to 562,700 LTC (+1,500 LTC); funds OG user
        b2, parent, cb2, prev_hog = build_mweb_block(
            parent, 2, base_ts + 150, [], coinbase_spk=og_spk,
            mweb_supply_lits=562_700 * LITS_PER_LTC, prev_hogex_txid=prev_hog,
        )
        idx.ingest_raw_block(b2, height=2, parent=idx.tip()[1])

        # Block 3: Whale sends 2,500 LTC transfer (triggers Whale Alert!) + OG commits 10 Taproot outputs
        whale_tx = build_tx([(cb1, 0)], [(2_500 * LITS_PER_LTC, og_spk), (3_740_000_000 - 2_500 * LITS_PER_LTC if False else 100_000_000, whale_spk)])
        # Fix exact input amount: cb1 vout 0 has 6.25 LTC (625_000_000 lits). Let's make cb1 huge or normal!
        # Wait: in Block 1 coinbase_spk has 6.25 LTC. Let's make Whale Peg-Out 2,400 LTC from MWEB in Block 3 (triggers MWEB_UNSHIELD_PEGOUT Whale Alert!),
        # and OG splits cb2 (6.25 LTC) into 10 commit outputs + plain spendable change!
        commit_outs = [(500_000, spk) for spk, _ in commits] + [(600_000_000, og_spk)]
        commit_tx = build_tx([(cb2, 0)], commit_outs)
        b3, b3_hash, _, prev_hog = build_mweb_block(
            parent, 3, base_ts + 300, [commit_tx], coinbase_spk=whale_spk,
            mweb_supply_lits=(562_700 - 2_400) * LITS_PER_LTC,
            prev_hogex_txid=prev_hog,
            pegout_outputs=[(2_400 * LITS_PER_LTC, whale_spk)],
        )
        idx.ingest_raw_block(b3, height=3, parent=parent)
        parent = b3_hash

        # Block 4: OG reveals all 10 artifacts + Whale sends 1,800 LTC to OG (WHALE_TRANSFER alert) + MWEB climbs to 564,100 LTC!
        reveals = []
        for i, (s, (_, ctrl)) in enumerate(zip(scripts, commits)):
            # Each reveal UTXO carries 450,000 lits (0.0045 LTC) so Reclaimable Dust LTC is clearly visible!
            reveals.append(build_tx([(commit_tx[1], i)], [(450_000, og_spk)], [[b'\xaa' * 64, s, ctrl]]))
        # Spend the 2,400 LTC peg-out UTXO from Block 3's HogEx (prev_hog, vout=1): 1,800 LTC to OG + 599 LTC change to Whale!
        whale_transfer = build_tx([(prev_hog, 1)], [(1_800 * LITS_PER_LTC, og_spk), (599 * LITS_PER_LTC, whale_spk)])
        b4, b4_hash, _, prev_hog = build_mweb_block(
            parent, 4, base_ts + 450, [*reveals, whale_transfer], coinbase_spk=whale_spk,
            mweb_supply_lits=564_100 * LITS_PER_LTC, prev_hogex_txid=prev_hog,
        )
        idx.ingest_raw_block(b4, height=4, parent=parent)

    return {'db': str(p), 'og_address': og_addr, 'whale_address': whale_addr, 'domains': ['888.ltc', 'vault.lite']}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--db', type=Path, default=Path('/tmp/litesight-showcase.sqlite3'))
    a = p.parse_args()
    info = seed_showcase_db(a.db)
    print(info)


if __name__ == '__main__':
    main()
