"""Generate a rich 28-block cryptographically valid Litecoin & MWEB showcase database for Litesight V1.0."""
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
        + encode_varint(440_000 + height * 25) + encode_varint(58_000 + height * 7)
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
    """Build a 28-block showcase SQLite DB covering MWEB flows, whales, 5 LTC-20 tokens, 8 SNS domains, 8 Number Clubs, and 10 Dust UTXOs."""
    p = Path(db_path)
    for ext in ('', '-wal', '-shm', '-journal'):
        cand = Path(str(p) + ext)
        if cand.exists():
            cand.unlink()

    og_spk = b'\x00\x14' + bytes.fromhex('1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d')
    whale_spk = b'\x00\x14' + bytes.fromhex('99887766554433221100ffeeddccbbaa99887766')
    degen_spk = b'\x00\x14' + bytes.fromhex('5566778899aabbccddeeff001122334455667788')
    maker_spk = b'\x00\x14' + bytes.fromhex('3344556677889900aabbccddeeff112233445566')
    og_addr, _ = script_to_address(og_spk, 'main')
    whale_addr, _ = script_to_address(whale_spk, 'main')
    degen_addr, _ = script_to_address(degen_spk, 'main')
    maker_addr, _ = script_to_address(maker_spk, 'main')

    base_ts = 1798020000  # Dec 23, 2026
    parent = GENESIS['main']
    prev_hog = None

    # Smooth 28-block MWEB shielded pool trajectory (around 559,200 -> 566,920 LTC)
    mweb_curve_ltc = [
        559_200, 559_650, 560_100, 560_900, 560_400, 561_250, 562_100,
        561_800, 562_450, 563_700, 561_900, 562_650, 563_800, 562_300,
        563_100, 564_000, 563_550, 564_200, 565_100, 564_750, 566_250,
        567_500, 565_100, 565_850, 566_400, 566_150, 566_550, 566_920,
    ]

    # Artifact scripts:
    # Protected Valuable Assets for OG Wallet (12 items):
    protected_scripts = [
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"deploy","tick":"lite","max":"84000000","lim":"4000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"deploy","tick":"chik","max":"21000000","lim":"1000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"deploy","tick":"mweb","max":"560000","lim":"500"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"deploy","tick":"lits","max":"100000000","lim":"10000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"deploy","tick":"\xf0\x9f\x9a\x80","max":"84000000","lim":"10000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lite","amt":"1500"}'),
        envelope_script(b'text/plain', b'{"p":"sns","op":"reg","name":"888.ltc"}'),
        envelope_script(b'text/plain', b'vault.lite'),
        envelope_script(b'text/plain', b'ai.ltc'),
        envelope_script(b'text/plain', b'pay.lite'),
        envelope_script(b'text/plain', b'{"p":"sns","op":"reg","name":"chikun.lits"}'),
        envelope_script(b'text/plain', b'888'),
        envelope_script(b'text/plain', b'12345'),
        envelope_script(b'text/plain', b'123456'),
        envelope_script(b'text/plain', b'2027'),
        envelope_script(b'text/plain', b'88'),
    ]

    # Mint scripts (credited to balance, receipt UTXO becomes reclaimable!) + Duplicates + Random 6D numbers for OG Wallet (10 items -> 0.125 LTC reclaimable!):
    dust_scripts = [
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"lite","amt":"4000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"chik","amt":"1000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"mweb","amt":"500"}'),
        envelope_script(b'text/plain', b'888.ltc'),       # duplicate .ltc domain!
        envelope_script(b'text/plain', b'vault.lite'),    # duplicate .lite domain!
        envelope_script(b'text/plain', b'12345'),         # duplicate 5D number!
        envelope_script(b'text/plain', b'482917'),        # ordinary 6D random filler!
        envelope_script(b'text/plain', b'739204'),        # ordinary 6D random filler!
        envelope_script(b'text/plain', b'591038'),        # ordinary 6D random filler!
        envelope_script(b'text/plain', b'614829'),        # ordinary 6D random filler!
    ]

    # Extra artifacts for Whale & Degen wallets:
    other_scripts = [
        (whale_spk, envelope_script(b'text/plain', b'whale.ltc')),
        (whale_spk, envelope_script(b'text/plain', b'888888')),
        (degen_spk, envelope_script(b'text/plain', b'halving.lite')),
        (degen_spk, envelope_script(b'text/plain', b'8')),
        (degen_spk, envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"lits","amt":"10000"}')),
    ]

    # Order scripts so deploys happen BEFORE mints and transfers!
    ordered_og = [
        *protected_scripts[:5],  # 5 deploys first
        *dust_scripts[:3],       # 3 mints (credits LITE=4000, CHIK=1000, MWEB=500!)
        protected_scripts[5],    # 1 transfer of 1500 LITE (now OG has 4000 LITE available!)
        *protected_scripts[6:],  # 5 canonical domains + 5 canonical premium numbers
        *dust_scripts[3:],       # 7 duplicate domains & random 6D numbers
    ]
    og_commits = [taproot_commit(s) for s in ordered_og]
    other_commits = [(owner_spk, s, *taproot_commit(s)) for owner_spk, s in other_scripts]

    # Market-Maker Orderbook Depth: 100%-minted `ords` token + rich multi-tier transferable cards for LITE, CHIK, MWEB, LITS, ORDS!
    maker_b26_scripts = [
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"deploy","tick":"ords","max":"10000","lim":"5000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"ords","amt":"5000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"ords","amt":"5000"}'),
        *[envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"lite","amt":"4000"}') for _ in range(9)],
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"chik","amt":"1000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"chik","amt":"1000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"mweb","amt":"500"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"mweb","amt":"500"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"lits","amt":"10000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"mint","tick":"lits","amt":"10000"}'),
    ]
    maker_b27_scripts = [
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lite","amt":"500"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lite","amt":"900"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lite","amt":"2000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lite","amt":"3000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lite","amt":"4000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lite","amt":"8000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lite","amt":"12000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"chik","amt":"300"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"chik","amt":"600"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"chik","amt":"900"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"mweb","amt":"200"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"mweb","amt":"450"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lits","amt":"2500"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lits","amt":"6000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"lits","amt":"10000"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"ords","amt":"1500"}'),
        envelope_script(b'application/json', b'{"p":"ltc-20","op":"transfer","tick":"ords","amt":"5000"}'),
    ]
    maker_all_scripts = [*maker_b26_scripts, *maker_b27_scripts]
    maker_commits = [taproot_commit(s) for s in maker_all_scripts]

    with LitesightIndex(p, network='main') as idx:
        og_coinbases = []
        maker_cb = None
        whale_pegouts = []
        large_pegout_11 = None
        pegin_utxo_21 = None
        large_pegout_23 = None

        # Blocks 1..24: build rich MWEB history, transparent Peg-Ins, Peg-Outs, and Whale Alerts!
        for h in range(1, 25):
            ts = base_ts + h * 150
            target_mweb = mweb_curve_ltc[h - 1] * LITS_PER_LTC
            prev_mweb = (mweb_curve_ltc[h - 2] * LITS_PER_LTC) if h > 1 else 558_500 * LITS_PER_LTC
            pegouts = []
            pegins = []
            extras = []

            if target_mweb < prev_mweb:
                diff = prev_mweb - target_mweb
                pegouts.append((diff, whale_spk))

            if h == 15 and large_pegout_11 is not None:
                # 1,800 LTC L1 split -> 1,500 LTC WHALE_TRANSFER + 299.9 LTC to degen
                wtx = build_tx([large_pegout_11], [(1_500 * LITS_PER_LTC, whale_spk), (29_990_000_000, degen_spk)])
                extras.append(wtx)
                pegin_utxo_21 = (wtx[1], 0)
            elif h == 21 and pegin_utxo_21 is not None:
                # 1,500 LTC shields back into MWEB via HogEx vin[1] -> triggers MWEB_SHIELD_PEGIN!
                pegins.append(pegin_utxo_21)
            elif h == 24 and large_pegout_23 is not None:
                # 2,400 LTC L1 whale movement -> 2,000 LTC WHALE_TRANSFER
                wtx = build_tx([large_pegout_23], [(2_000 * LITS_PER_LTC, whale_spk), (39_990_000_000, degen_spk)])
                extras.append(wtx)
            elif h in (6, 12, 18) and whale_pegouts:
                prev_h_tx, prev_vout, prev_amt = whale_pegouts.pop(0)
                send_amt = prev_amt - 10_000_000
                wtx = build_tx([(prev_h_tx, prev_vout)], [(send_amt, degen_spk), (5_000_000, whale_spk)])
                extras.append(wtx)

            miner = og_spk if h <= 6 else (maker_spk if h == 7 else (whale_spk if h % 2 == 0 else degen_spk))
            blk_raw, parent, cb_txid, prev_hog = build_mweb_block(
                parent, h, ts, extras,
                coinbase_spk=miner,
                mweb_supply_lits=target_mweb,
                prev_hogex_txid=prev_hog,
                pegin_inputs=pegins,
                pegout_outputs=pegouts,
            )
            idx.ingest_raw_block(blk_raw, height=h, parent=idx.tip()[1])
            if h <= 6:
                og_coinbases.append(cb_txid)
            elif h == 7:
                maker_cb = cb_txid
            if h == 11 and pegouts:
                large_pegout_11 = (prev_hog, 1)
            elif h == 23 and pegouts:
                large_pegout_23 = (prev_hog, 1)
            elif pegouts:
                whale_pegouts.append((prev_hog, 1, pegouts[0][0]))

        # Block 25: Commit all 26 OG Taproot outputs + 5 Whale/Degen Taproot outputs
        # Spend 3 OG coinbases (3 * 6.25 = 18.75 LTC)
        commit_outs = [(1_300_000, spk) for spk, _ in og_commits]  # 26 * 0.013 LTC = 0.338 LTC
        commit_outs.extend((1_300_000, spk) for _, _, spk, _ in other_commits)
        commit_outs.append((18 * LITS_PER_LTC, og_spk))  # 18 LTC plain spendable change!
        commit_tx = build_tx([(cb, 0) for cb in og_coinbases[:3]], commit_outs)
        maker_outs = [(1_300_000, spk) for spk, _ in maker_commits]
        maker_outs.append((5 * LITS_PER_LTC, maker_spk))
        maker_commit_tx = build_tx([(maker_cb, 0)], maker_outs)
        b25, parent, _, prev_hog = build_mweb_block(
            parent, 25, base_ts + 25 * 150, [commit_tx, maker_commit_tx],
            coinbase_spk=whale_spk, mweb_supply_lits=mweb_curve_ltc[24] * LITS_PER_LTC, prev_hogex_txid=prev_hog,
        )
        idx.ingest_raw_block(b25, height=25, parent=idx.tip()[1])

        # Block 26: Reveal 5 LTC-20 deploys + 3 OG mints + maker `ords` deploy & multi-token mints
        rev26 = []
        for i in range(8):
            s = ordered_og[i]
            _, ctrl = og_commits[i]
            rev26.append(build_tx([(commit_tx[1], i)], [(1_250_000, og_spk)], [[b'\xaa' * 64, s, ctrl]]))
        for m_idx in range(len(maker_b26_scripts)):
            ms = maker_all_scripts[m_idx]
            _, mctrl = maker_commits[m_idx]
            rev26.append(build_tx([(maker_commit_tx[1], m_idx)], [(1_250_000, maker_spk)], [[b'\xab' * 64, ms, mctrl]]))
        b26, parent, _, prev_hog = build_mweb_block(
            parent, 26, base_ts + 26 * 150, rev26,
            coinbase_spk=whale_spk, mweb_supply_lits=mweb_curve_ltc[25] * LITS_PER_LTC, prev_hogex_txid=prev_hog,
        )
        idx.ingest_raw_block(b26, height=26, parent=idx.tip()[1])

        # Block 27: Reveal OG transfer + canonical domains + canonical numbers + Whale/Degen + 17 Maker Transfer Cards!
        rev27 = []
        for i in range(8, 19):
            s = ordered_og[i]
            _, ctrl = og_commits[i]
            rev27.append(build_tx([(commit_tx[1], i)], [(1_250_000, og_spk)], [[b'\xbb' * 64, s, ctrl]]))
        for j, (owner_spk, s, _, ctrl) in enumerate(other_commits):
            vout_idx = len(og_commits) + j
            rev27.append(build_tx([(commit_tx[1], vout_idx)], [(1_250_000, owner_spk)], [[b'\xcc' * 64, s, ctrl]]))
        for m_idx in range(len(maker_b26_scripts), len(maker_all_scripts)):
            ms = maker_all_scripts[m_idx]
            _, mctrl = maker_commits[m_idx]
            rev27.append(build_tx([(maker_commit_tx[1], m_idx)], [(1_250_000, maker_spk)], [[b'\xcd' * 64, ms, mctrl]]))
        b27, parent, _, prev_hog = build_mweb_block(
            parent, 27, base_ts + 27 * 150, rev27,
            coinbase_spk=degen_spk, mweb_supply_lits=mweb_curve_ltc[26] * LITS_PER_LTC, prev_hogex_txid=prev_hog,
        )
        idx.ingest_raw_block(b27, height=27, parent=idx.tip()[1])

        # Block 28: Reveal the 7 duplicate domains & random 6D numbers on OG Wallet + 1,500 LTC MWEB Peg-In / Whale movement!
        rev28 = []
        for i in range(19, 26):
            s = ordered_og[i]
            _, ctrl = og_commits[i]
            rev28.append(build_tx([(commit_tx[1], i)], [(1_250_000, og_spk)], [[b'\xdd' * 64, s, ctrl]]))
        b28, parent, _, prev_hog = build_mweb_block(
            parent, 28, base_ts + 28 * 150, rev28,
            coinbase_spk=whale_spk, mweb_supply_lits=mweb_curve_ltc[27] * LITS_PER_LTC, prev_hogex_txid=prev_hog,
        )
        idx.ingest_raw_block(b28, height=28, parent=idx.tip()[1])

    return {
        'db': str(p),
        'blocks': 28,
        'og_address': og_addr,
        'whale_address': whale_addr,
        'degen_address': degen_addr,
        'maker_address': maker_addr,
        'domains': ['888.ltc', 'vault.lite', 'ai.ltc', 'pay.lite', 'chikun.lits', 'whale.ltc', 'halving.lite'],
    }


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--db', type=Path, default=Path('/tmp/litesight-showcase.sqlite3'))
    a = p.parse_args()
    info = seed_showcase_db(a.db)
    print(info)


if __name__ == '__main__':
    main()
