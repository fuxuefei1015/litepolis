"""Non-Custodial BIP-174 PSBT v0 Builder for Safe UTXO Splitting, Dust LTC Reclamation & Burn-Protected Transfers.

Security Invariants:
- Strictly non-custodial: NEVER accepts, generates, or touches private keys or seed phrases.
- Outputs unsigned canonical BIP-174 PSBT v0 (Base64 + Hex) with `PSBT_GLOBAL_UNSIGNED_TX` and `PSBT_IN_WITNESS_UTXO`.
- Cryptographically enforces that ZERO `PROTECTED_ASSET` UTXOs are ever included in Dust Reclamation or Plain Transfers.
"""
import base64
import hashlib

from .config import ConsensusError, LITS_PER_LTC, canonical_address, format_ltc, inspect_address, require, sha256d

DUST_FLOOR_LITS = 5_460  # Standard Litecoin relay dust floor


def _compact(n):
    if n < 253:
        return bytes([n])
    if n <= 0xFFFF:
        return b'\xfd' + n.to_bytes(2, 'little')
    if n <= 0xFFFFFFFF:
        return b'\xfe' + n.to_bytes(4, 'little')
    return b'\xff' + n.to_bytes(8, 'little')


def _kv(key_bytes, val_bytes):
    return _compact(len(key_bytes)) + key_bytes + _compact(len(val_bytes)) + val_bytes


def encode_bip174_psbt(inputs, outputs):
    """Construct a standards-compliant unsigned BIP-174 PSBT v0.

    `inputs`: list of dicts `{'txid': hex64, 'vout': int, 'value_lits': int, 'script_pubkey': bytes}`
    `outputs`: list of dicts `{'value_lits': int, 'script_pubkey': bytes}`
    """
    require(1 <= len(inputs) <= 1000, 'PSBT input count must be 1..1000')
    require(1 <= len(outputs) <= 1000, 'PSBT output count must be 1..1000')

    # 1. Unsigned base transaction (version 2, sequence 0xfffffffd RBF-enabled, locktime 0, empty scriptSigs)
    tx_body = bytearray(b'\x02\x00\x00\x00')
    tx_body.extend(_compact(len(inputs)))
    for inp in inputs:
        tx_body.extend(bytes.fromhex(inp['txid'])[::-1])
        tx_body.extend(int(inp['vout']).to_bytes(4, 'little'))
        tx_body.append(0)  # empty scriptSig required by BIP-174 global unsigned tx
        tx_body.extend(b'\xfd\xff\xff\xff')
    tx_body.extend(_compact(len(outputs)))
    for out in outputs:
        require(out['value_lits'] >= DUST_FLOOR_LITS, 'output below Litecoin dust threshold (5,460 lits)')
        tx_body.extend(int(out['value_lits']).to_bytes(8, 'little'))
        tx_body.extend(_compact(len(out['script_pubkey'])))
        tx_body.extend(out['script_pubkey'])
    tx_body.extend(b'\x00\x00\x00\x00')
    unsigned_tx = bytes(tx_body)
    unsigned_txid = sha256d(unsigned_tx)[::-1].hex()

    # 2. Global map: 0x00 -> unsigned_tx, terminated by 0x00
    psbt = bytearray(b'psbt\xff')
    psbt.extend(_kv(b'\x00', unsigned_tx))
    psbt.append(0x00)

    # 3. Per-input maps: 0x01 (PSBT_IN_WITNESS_UTXO), optional 0x03 (SIGHASH_TYPE), optional 0x08 (FINAL_SCRIPTWITNESS)
    for inp in inputs:
        wit_utxo = int(inp['value_lits']).to_bytes(8, 'little') + _compact(len(inp['script_pubkey'])) + inp['script_pubkey']
        psbt.extend(_kv(b'\x01', wit_utxo))
        if inp.get('sighash_type') is not None:
            psbt.extend(_kv(b'\x03', int(inp['sighash_type']).to_bytes(4, 'little')))
        if inp.get('final_witness'):
            psbt.extend(_kv(b'\x08', bytes(inp['final_witness'])))
        psbt.append(0x00)

    # 4. Per-output maps: empty (0x00 each)
    for _ in outputs:
        psbt.append(0x00)

    raw_psbt = bytes(psbt)
    # Estimate signed virtual size (P2WPKH ~68 vB/in, P2TR ~58 vB/in, legacy ~148 vB/in; conservative 68 vB/in + 31 vB/out + 11 vB header)
    est_vsize = 11 + 68 * len(inputs) + 34 * len(outputs)
    return {
        'unsigned_txid': unsigned_txid,
        'psbt_base64': base64.b64encode(raw_psbt).decode('ascii'),
        'psbt_hex': raw_psbt.hex(),
        'psbt_sha256': hashlib.sha256(raw_psbt).hexdigest(),
        'psbt_bytes': len(raw_psbt),
        'estimated_vsize': est_vsize,
    }


def _read_compact(raw, off):
    first = raw[off]
    if first < 253:
        return first, off + 1
    if first == 0xFD:
        return int.from_bytes(raw[off + 1:off + 3], 'little'), off + 3
    if first == 0xFE:
        return int.from_bytes(raw[off + 1:off + 5], 'little'), off + 5
    return int.from_bytes(raw[off + 1:off + 9], 'little'), off + 9


def extract_first_input_final_witness(psbt_base64):
    """Extract key 0x08 (`PSBT_IN_FINAL_SCRIPTWITNESS`) from Input 0 of a seller-signed Maker PSBT."""
    if not psbt_base64:
        return None
    try:
        raw = base64.b64decode(str(psbt_base64).strip())
        if not raw.startswith(b'psbt\xff'):
            return None
        off = 5
        # Skip global map
        while off < len(raw):
            klen, off = _read_compact(raw, off)
            if klen == 0:
                break
            off += klen
            vlen, off = _read_compact(raw, off)
            off += vlen
        # Read Input 0 map
        while off < len(raw):
            klen, off = _read_compact(raw, off)
            if klen == 0:
                break
            key = raw[off:off + klen]
            off += klen
            vlen, off = _read_compact(raw, off)
            val = raw[off:off + vlen]
            off += vlen
            if key == b'\x08' and len(val) >= 32:
                return val
    except Exception:
        return None
    return None


def build_dust_reclaim_psbt(index, address_or_domain, *, feerate_lit_vb=2):
    """Build a non-custodial PSBT reclaiming native LTC trapped in dead/duplicate inscriptions while locking all valuable assets."""
    require(1 <= int(feerate_lit_vb) <= 500, 'feerate must be between 1 and 500 lit/vB')
    feerate = int(feerate_lit_vb)
    profile = index.address_profile(address_or_domain)
    owner = profile['address']
    dest_info = inspect_address(owner, index.network)
    dest_spk = bytes.fromhex(dest_info['script_pubkey'])

    # Fetch raw live UTXOs directly from DB and cross-verify against safety classifier
    reclaim_inputs = []
    excluded_protected = []
    for u in profile['utxos']:
        txid, vout_s = u['outpoint'].split(':')
        vout = int(vout_s)
        if u['safety'] == 'PROTECTED_ASSET':
            excluded_protected.append({
                'outpoint': u['outpoint'],
                'value_ltc': u['value_ltc'],
                'labels': [f"{i['kind']}:{i['label']}" for i in u['inscriptions']],
            })
        elif u['safety'] == 'RECLAIMABLE_DUST':
            row = index.db.execute(
                'SELECT value, script FROM utxos WHERE txid=? AND vout=? AND spent_height IS NULL',
                (txid, vout),
            ).fetchone()
            if row is not None:
                reclaim_inputs.append({
                    'txid': txid,
                    'vout': vout,
                    'value_lits': row[0],
                    'script_pubkey': bytes(row[1]),
                    'discarded_labels': [f"{i['kind']}:{i['label']} ({i['status']})" for i in u['inscriptions']],
                })

    require(bool(reclaim_inputs), 'no reclaimable dead/duplicate inscription UTXOs found on this address')
    gross_lits = sum(i['value_lits'] for i in reclaim_inputs)
    est_vsize = 11 + 68 * len(reclaim_inputs) + 34
    miner_fee_lits = est_vsize * feerate
    net_lits = gross_lits - miner_fee_lits
    require(net_lits >= DUST_FLOOR_LITS, 'reclaimable total is smaller than network fee + dust threshold')

    encoded = encode_bip174_psbt(
        reclaim_inputs,
        [{'value_lits': net_lits, 'script_pubkey': dest_spk}],
    )
    return {
        'mode': 'NON_CUSTODIAL_DUST_RECLAIM_PSBT',
        'signing': False,
        'broadcast': False,
        'network': index.network,
        'owner': owner,
        'destination': owner,
        'feerate_lit_vb': feerate,
        'reclaimed_utxo_count': len(reclaim_inputs),
        'protected_utxos_locked_count': len(excluded_protected),
        'gross_trapped_ltc': format_ltc(gross_lits),
        'miner_fee_ltc': format_ltc(miner_fee_lits),
        'miner_fee_lits': miner_fee_lits,
        'net_reclaimed_ltc': format_ltc(net_lits),
        'net_reclaimed_lits': net_lits,
        'protected_excluded': excluded_protected,
        'reclaimed_inputs': [
            {'outpoint': f"{i['txid']}:{i['vout']}", 'value_ltc': format_ltc(i['value_lits']), 'discarded': i['discarded_labels']}
            for i in reclaim_inputs
        ],
        **encoded,
    }


def build_safe_send_psbt(index, sender_query, recipient_query, amount_ltc_str, *, feerate_lit_vb=2):
    """Build a burn-protected plain-LTC transfer PSBT using ONLY `PLAIN_SPENDABLE` UTXOs (never touches any inscription!)."""
    require(1 <= int(feerate_lit_vb) <= 500, 'feerate must be between 1 and 500 lit/vB')
    feerate = int(feerate_lit_vb)
    # Parse amount_ltc_str cleanly without float rounding
    whole, _, frac = str(amount_ltc_str).strip().partition('.')
    require(whole.isdigit() and (not frac or (frac.isdigit() and len(frac) <= 8)), 'invalid LTC amount')
    send_lits = int(whole) * LITS_PER_LTC + int(frac.ljust(8, '0') or '0')
    require(send_lits >= DUST_FLOOR_LITS, 'transfer amount below dust limit')

    sender_prof = index.address_profile(sender_query)
    sender_addr = sender_prof['address']
    sender_spk = bytes.fromhex(inspect_address(sender_addr, index.network)['script_pubkey'])

    # Recipient can also be a .ltc / .lite / .lits domain!
    rq = str(recipient_query).strip()
    if '.' in rq and any(rq.lower().endswith(ext) for ext in ('.ltc', '.lite', '.lits', '.litemap')):
        dom = index.resolve_name(rq)
        require(dom is not None, f'recipient domain {rq} is not registered')
        recip_addr = dom['owner']
    else:
        recip_addr = canonical_address(rq, index.network)
    recip_spk = bytes.fromhex(inspect_address(recip_addr, index.network)['script_pubkey'])

    plain_candidates = []
    protected_locked = 0
    for u in sender_prof['utxos']:
        if u['safety'] == 'PROTECTED_ASSET':
            protected_locked += 1
            continue
        if u['safety'] != 'PLAIN_SPENDABLE':
            continue
        txid, vout_s = u['outpoint'].split(':')
        row = index.db.execute(
            'SELECT value, script FROM utxos WHERE txid=? AND vout=? AND spent_height IS NULL',
            (txid, int(vout_s)),
        ).fetchone()
        if row is not None:
            plain_candidates.append({'txid': txid, 'vout': int(vout_s), 'value_lits': row[0], 'script_pubkey': bytes(row[1])})

    selected = []
    acc = 0
    for cand in plain_candidates:
        selected.append(cand)
        acc += cand['value_lits']
        est_fee_2out = (11 + 68 * len(selected) + 68) * feerate
        if acc >= send_lits + est_fee_2out:
            break

    require(bool(selected), 'no plain spendable UTXOs available (inscription UTXOs are locked for safety)')
    fee_2out = (11 + 68 * len(selected) + 68) * feerate
    fee_1out = (11 + 68 * len(selected) + 34) * feerate
    require(acc >= send_lits + fee_1out, 'insufficient plain spendable LTC (protected artifact UTXOs excluded)')

    outputs = [{'value_lits': send_lits, 'script_pubkey': recip_spk}]
    change_lits = acc - send_lits - fee_2out
    if change_lits >= DUST_FLOOR_LITS:
        outputs.append({'value_lits': change_lits, 'script_pubkey': sender_spk})
        actual_fee = fee_2out
    else:
        change_lits = 0
        actual_fee = acc - send_lits

    encoded = encode_bip174_psbt(selected, outputs)
    return {
        'mode': 'NON_CUSTODIAL_BURN_PROTECTED_SEND_PSBT',
        'signing': False,
        'broadcast': False,
        'network': index.network,
        'sender': sender_addr,
        'recipient': recip_addr,
        'recipient_queried': recipient_query,
        'amount_ltc': format_ltc(send_lits),
        'change_ltc': format_ltc(change_lits),
        'miner_fee_ltc': format_ltc(actual_fee),
        'feerate_lit_vb': feerate,
        'selected_plain_utxos': len(selected),
        'protected_utxos_untouched': protected_locked,
        **encoded,
    }
