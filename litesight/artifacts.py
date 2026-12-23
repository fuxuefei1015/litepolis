"""On-Chain Artifacts Engine: Ordinal Envelopes, LTC-20 Rulesets, .ltc/.lite/.lits SNS Names & Pure-Number Clubs."""
import hashlib
import json
import re

MAX_ENVELOPES_PER_BLOCK = 65_536
MAX_SCRIPT_BYTES = 520_000
MAX_BODY_BYTES = 520_000

TAG_CONTENT_TYPE = b'\x01'
TAG_POINTER = b'\x02'
TAG_PARENT = b'\x03'
TAG_CONTENT_ENCODING = b'\x09'
TAG_DELEGATE = b'\x0b'

SUPPORTED_SNS_TLDS = ('ltc', 'lite', 'lits', 'litemap')
SNS_NAME_RE = re.compile(r'\A([a-z0-9][a-z0-9_-]{0,62})\.(ltc|lite|lits|litemap)\Z')
PURE_NUMBER_RE = re.compile(r'\A[0-9]{1,6}\Z')

PROFILES = ('ord_metaprotocols', 'strict_v0116', 'noshi_compat')
UINT64 = 2**64 - 1
INT64 = 2**63 - 1
STRICT_NUMBER_RE = re.compile(r'(?:0|[1-9][0-9]*)(?:\.[0-9]+)?\Z', re.ASCII)
RELAXED_NUMBER_RE = re.compile(r'[0-9]+(?:\.[0-9]+)?\Z', re.ASCII)
STRICT_TICKER_RE = re.compile(r'[A-Za-z0-9]{4}\Z', re.ASCII)


class RuleError(ValueError):
    pass


def _no_dup_pairs(pairs):
    out = {}
    for k, v in pairs:
        if k in out:
            raise ValueError('duplicate JSON key')
        out[k] = v
    return out


def strict_json(data):
    text = data.decode('utf-8') if isinstance(data, bytes) else data
    return json.loads(
        text,
        object_pairs_hook=_no_dup_pairs,
        parse_constant=lambda _: (_ for _ in ()).throw(ValueError('non-finite JSON')),
    )


def format_units(n, decimals):
    q, r = divmod(int(n), 10 ** decimals)
    return str(q) if not r else f'{q}.{r:0{decimals}d}'.rstrip('0')


def parse_units(value, decimals, *, allow_leading_zeros=True, allow_numeric=False, max_integer=UINT64, allow_zero=False):
    if allow_numeric and type(value) in (int, float) and not isinstance(value, bool):
        value = str(value)
    if not isinstance(value, str) or len(value) > 80:
        raise RuleError('amount must be a decimal string')
    pat = RELAXED_NUMBER_RE if allow_leading_zeros else STRICT_NUMBER_RE
    if not pat.fullmatch(value):
        raise RuleError('invalid decimal format')
    whole, _, frac = value.partition('.')
    frac = frac.rstrip('0')
    if len(frac) > decimals:
        raise RuleError('too many decimal places')
    n = int(whole) * (10 ** decimals) + int(frac.ljust(decimals, '0') or '0')
    if n == 0:
        if allow_zero:
            return 0
        raise RuleError('zero amount not permitted')
    if not (0 < n <= max_integer * (10 ** decimals)):
        raise RuleError('amount out of range')
    return n


def parse_ltc20_payload(raw_text, profile='ord_metaprotocols'):
    if profile not in PROFILES:
        raise ValueError(f'unknown profile {profile}')
    if not isinstance(raw_text, str) or len(raw_text.encode('utf-8')) > 4096:
        raise RuleError('invalid payload length')
    try:
        obj = strict_json(raw_text)
    except (ValueError, TypeError, RecursionError) as exc:
        raise RuleError('invalid JSON') from exc
    if not isinstance(obj, dict):
        raise RuleError('JSON root must be object')
    proto = obj.get('p')
    op = obj.get('op')
    if profile == 'noshi_compat':
        if not isinstance(proto, str) or 'ltc-20' not in proto or op not in ('deploy', 'mint', 'transfer'):
            raise RuleError('unsupported protocol/op')
    elif proto != 'ltc-20' or op not in ('deploy', 'mint', 'transfer'):
        raise RuleError('unsupported protocol/op')

    tick = obj.get('tick')
    if not isinstance(tick, str):
        raise RuleError('missing ticker')
    tbytes = len(tick.encode('utf-8'))
    if profile == 'strict_v0116':
        if not STRICT_TICKER_RE.fullmatch(tick):
            raise RuleError('strict subset requires 4 ASCII alphanumeric chars')
    elif profile == 'ord_metaprotocols':
        if tbytes != 4 and not (op == 'deploy' and tbytes == 5 and obj.get('self_mint') == 'true'):
            raise RuleError('ticker must be 4 UTF-8 bytes (or 5 with self_mint)')
    else:
        if tbytes != 4:
            raise RuleError('ticker must be 4 UTF-8 bytes')
    return obj, tick.lower()


def parse_ltc20_decimals(obj, profile='ord_metaprotocols'):
    if 'dec' not in obj:
        return 18
    raw = obj['dec']
    if profile == 'strict_v0116':
        if not isinstance(raw, str) or not re.fullmatch(r'(?:0|[1-9][0-9]?)', raw) or int(raw) > 18:
            raise RuleError('invalid decimals')
        return int(raw)
    if profile == 'ord_metaprotocols':
        if not isinstance(raw, str):
            return 18
        if not re.fullmatch(r'[0-9]+', raw) or int(raw) > 18:
            raise RuleError('invalid decimals')
        return int(raw)
    if type(raw) is int and 0 <= raw <= 18:
        return raw
    raise RuleError('invalid decimals')


def classify_number_pattern(digits):
    """Detect premium numeric traits on 1..6 digit pure-number inscriptions (e.g. 888, 12345, 123456)."""
    n = len(digits)
    club = {1: '1D', 2: '2D', 3: '3D (Sub-1K)', 4: '4D (10k Club)', 5: '5D (100k Club)', 6: '6D (1M Club)'}[n]
    if n >= 2 and len(set(digits)) == 1:
        return club, 'repeating', True
    asc = '01234567890'
    desc = '09876543210'
    if n >= 3 and (digits in asc or digits in desc):
        return club, 'sequential', True
    if n >= 3 and digits == digits[::-1]:
        return club, 'palindrome', n <= 5
    # 1D-4D canonical numbers are scarce (<10,000 total); ordinary 5D/6D random numbers are non-premium
    return club, 'standard', (n <= 4)


def _parse_instructions(script):
    ops = []
    i = 0
    limit = len(script)
    while i < limit:
        off = i
        op = script[i]
        i += 1
        if op == 0:
            ops.append((off, 0, b''))
        elif 1 <= op <= 75:
            if i + op > limit:
                raise ValueError('truncated script push')
            ops.append((off, op, script[i:i + op]))
            i += op
        elif op in (76, 77, 78):
            w = {76: 1, 77: 2, 78: 4}[op]
            if i + w > limit:
                raise ValueError('truncated push length')
            sz = int.from_bytes(script[i:i + w], 'little')
            i += w
            if i + sz > limit:
                raise ValueError('truncated push payload')
            ops.append((off, op, script[i:i + sz]))
            i += sz
        elif op == 0x4F:
            ops.append((off, op, b'\x81'))
        elif 0x51 <= op <= 0x60:
            ops.append((off, op, bytes([op - 0x50])))
        else:
            ops.append((off, op, None))
    return ops


def _extract_tapscript(stack):
    if not stack:
        return None
    has_annex = False
    if len(stack) >= 2 and stack[-1].startswith(b'\x50'):
        stack = stack[:-1]
        has_annex = True
    if len(stack) < 2:
        return None
    ctrl = stack[-1]
    if not (33 <= len(ctrl) <= 33 + 32 * 128 and (len(ctrl) - 33) % 32 == 0 and ctrl[0] in (0xC0, 0xC1)):
        return None
    return stack[-2], ctrl, has_annex


def parse_script_envelopes(script):
    if not isinstance(script, bytes) or len(script) > MAX_SCRIPT_BYTES:
        return []
    try:
        ops = _parse_instructions(script)
    except ValueError as err:
        return [{'malformed': True, 'reason': str(err), 'opcode_offset': 0}]

    envelopes = []
    idx = 0
    total = len(ops)
    while idx + 2 < total:
        off0, op0, d0 = ops[idx]
        _, op1, _ = ops[idx + 1]
        _, _, d2 = ops[idx + 2]
        if d0 == b'' and op0 in (0, 76, 77, 78) and op1 == 0x63 and d2 == b'ord':
            cur = idx + 3
            tags = {}
            chunks = []
            in_body = False
            closed = False
            bad = None
            while cur < total:
                _, cop, cdata = ops[cur]
                if cop == 0x68:
                    closed = True
                    cur += 1
                    break
                if cdata is None:
                    bad = f'non-push opcode 0x{cop:02x}'
                    cur += 1
                    break
                if in_body:
                    chunks.append(cdata)
                    cur += 1
                elif cdata == b'':
                    in_body = True
                    cur += 1
                else:
                    if cur + 1 >= total or ops[cur + 1][2] is None:
                        bad = 'unpaired envelope tag'
                        cur += 1
                        break
                    tags.setdefault(cdata, []).append(ops[cur + 1][2])
                    cur += 2
            if not closed and bad is None:
                bad = 'unclosed OP_IF'
            body = b''.join(chunks)
            if len(body) > MAX_BODY_BYTES and bad is None:
                bad = 'oversized body'
            ct_raw = b''.join(tags.get(TAG_CONTENT_TYPE, []))
            ptr_raw = tags[TAG_POINTER][0] if TAG_POINTER in tags else None
            ptr = int.from_bytes(ptr_raw, 'little') if ptr_raw and len(ptr_raw) <= 8 else None
            envelopes.append({
                'malformed': bad is not None,
                'reason': bad,
                'opcode_offset': off0,
                'content_type': ct_raw.decode('utf-8', errors='replace') if ct_raw else '',
                'pointer': ptr,
                'has_parent': TAG_PARENT in tags,
                'has_delegate': TAG_DELEGATE in tags,
                'content_encoding': b''.join(tags.get(TAG_CONTENT_ENCODING, [])).decode('utf-8', errors='replace') or None,
                'body': body,
                'body_bytes': len(body),
                'body_sha256': hashlib.sha256(body).hexdigest(),
            })
            idx = cur
        else:
            idx += 1
    return envelopes


def classify_artifact(env):
    """Classify an ordinal envelope into LTC20, SNS_NAME (.ltc/.lite/.lits), PURE_NUMBER (1D..6D), MEDIA, or OTHER."""
    if env.get('malformed'):
        return {'kind': 'MALFORMED', 'reason': env.get('reason', 'malformed')}
    ct = (env.get('content_type') or '').strip().lower()
    mime = ct.split(';', 1)[0].strip() if ct else ''
    if env.get('content_encoding'):
        return {'kind': 'ENCODED_ARTIFACT', 'mime': mime}
    if mime.startswith(('image/', 'audio/', 'video/', 'model/')) or mime == 'text/html':
        return {'kind': 'MEDIA_NFT', 'mime': mime}

    if mime not in ('text/plain', 'application/json', ''):
        return {'kind': 'OTHER_ARTIFACT', 'mime': mime}

    try:
        text = env['body'].decode('utf-8')
    except UnicodeDecodeError:
        return {'kind': 'BINARY_ARTIFACT', 'mime': mime}

    stripped = text.strip()
    # 1. Check JSON payloads (ltc-20, sns, etc.)
    if stripped.startswith('{') and stripped.endswith('}'):
        try:
            obj = strict_json(text)
        except (ValueError, RecursionError):
            obj = None
        if isinstance(obj, dict):
            proto = obj.get('p')
            if proto == 'ltc-20':
                return {'kind': 'LTC20', 'mime': mime, 'text': text, 'json': obj}
            if proto == 'sns' and obj.get('op') == 'reg' and isinstance(obj.get('name'), str):
                cand = obj['name'].strip().lower()
                m = SNS_NAME_RE.fullmatch(cand)
                if m:
                    label, tld = m.group(1), m.group(2)
                    return {
                        'kind': 'SNS_NAME',
                        'mime': mime,
                        'domain': f'{label}.{tld}',
                        'label': label,
                        'tld': tld,
                        'is_premium': len(label) <= 4 or PURE_NUMBER_RE.fullmatch(label) is not None and len(label) <= 4,
                        'format': 'sns_json',
                    }
            if isinstance(proto, str) and proto:
                return {'kind': 'OTHER_PROTOCOL', 'mime': mime, 'protocol': proto}

    # 2. Check plain-text SNS domain inscriptions (e.g. "888.ltc", "alice.lite", "140.lits")
    if '\n' not in stripped and '\r' not in stripped and len(stripped) <= 75:
        low = stripped.lower()
        m_sns = SNS_NAME_RE.fullmatch(low)
        if m_sns:
            label, tld = m_sns.group(1), m_sns.group(2)
            return {
                'kind': 'SNS_NAME',
                'mime': mime,
                'domain': f'{label}.{tld}',
                'label': label,
                'tld': tld,
                'is_premium': len(label) <= 4,
                'format': 'plain_text',
            }

        # 3. Check plain-text pure-number inscriptions (e.g. "888", "12345", "123456")
        if PURE_NUMBER_RE.fullmatch(stripped):
            club, pattern, is_premium = classify_number_pattern(stripped)
            return {
                'kind': 'PURE_NUMBER',
                'mime': mime,
                'number_text': stripped,
                'digits': len(stripped),
                'club': club,
                'pattern': pattern,
                'is_premium': is_premium,
            }

    return {'kind': 'TEXT_INSCRIPTION', 'mime': mime}


def scan_block_artifacts(txs, *, limit=MAX_ENVELOPES_PER_BLOCK):
    rows = []
    for tx_index, tx in enumerate(txs):
        if tx.get('coinbase'):
            continue
        txid = tx['txid_hex']
        ord_idx = 0
        for vin, stack in enumerate(tx.get('stacks', ())):
            ext = _extract_tapscript(stack)
            if ext is None:
                continue
            script, ctrl, has_annex = ext
            for env in parse_script_envelopes(script):
                if len(rows) >= limit:
                    raise ValueError('block envelope budget exceeded')
                cls = classify_artifact(env)
                rows.append({
                    'tx_index': tx_index,
                    'txid': txid,
                    'inscription_id': f'{txid}i{ord_idx}',
                    'ordinal_index': ord_idx,
                    'input_index': vin,
                    'has_annex': has_annex,
                    'script': script,
                    'control': ctrl,
                    'pointer': env.get('pointer'),
                    'content_type': env.get('content_type'),
                    'body_bytes': env.get('body_bytes', 0),
                    'body_sha256': env.get('body_sha256'),
                    **cls,
                })
                ord_idx += 1
    return rows
