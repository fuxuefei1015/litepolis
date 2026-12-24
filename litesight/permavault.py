"""Permavault: Litecoin permanent archive engine + legacy-name revival checker.

Two jobs, zero third-party dependencies:

1. **Name revival** – the noshi "New Internet" (NI) protocol counts any plain-text inscription
   whose whole body is ``label.tld`` as a name, first-is-first, with *no activation height*.
   So 2023-era ``.ltc`` / ``.lite`` inscriptions can be live names today.  We mirror the NI
   name rules locally and ask a public ord gateway (default https://index.noshi.cc) for the
   authoritative registration.

2. **Archive engine** – split any file into inscription-sized chunks, add XOR parity per group
   (one lost/corrupted chunk per group can be rebuilt), quote the exact Litecoin fee, export an
   ``ord wallet batch`` package, build the final on-chain manifest, and restore + verify a file
   from any ord gateway (or from local chunk files).

Nothing here signs, holds keys or broadcasts.
"""
import argparse
import gzip
import hashlib
import json
import lzma
import math
import re
import threading
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

DEFAULT_GATEWAY = 'https://index.noshi.cc'
FORMAT_TAG = 'lvault'
FORMAT_VERSION = 1

# Litecoin standard tx weight limit is 400,000 WU; keep each reveal comfortably below it.
DEFAULT_CHUNK = 380_000
MAX_CHUNK = 390_000
DEFAULT_GROUP = 16
MAX_CHUNKS = 2_000          # manifest must fit in one inscription (~150 B per entry)
DEFAULT_POSTAGE_LITS = 10_000   # value kept with each inscription (noshi / ord default on Litecoin)
COMMIT_VBYTES = 155         # 1-in / 2-out P2TR commit, per inscription (conservative)
REVEAL_BASE_VBYTES = 105
LITS_PER_LTC = 100_000_000
LITECOIN_BLOCK_WEIGHT = 4_000_000
BLOCK_SECONDS = 150

INSCRIPTION_ID_RE = re.compile(r'^[0-9a-f]{64}i\d{1,6}$')
ADDRESS_RE = re.compile(r'^(ltc1[02-9ac-hj-np-z]{8,87}|[LM3][1-9A-HJ-NP-Za-km-z]{25,34})$')


class PermavaultError(ValueError):
    pass


# --------------------------------------------------------------------------------------------
# Gateway client (read-only HTTP against an ord / noshi index)
# --------------------------------------------------------------------------------------------

class Gateway:
    """Tiny read-only ord gateway client with a TTL cache. ``fetcher`` is injectable for tests."""

    def __init__(self, base=DEFAULT_GATEWAY, *, timeout=15, fetcher=None, ttl=300):
        self.base = base.rstrip('/')
        self.timeout = timeout
        self.ttl = ttl
        self._fetcher = fetcher or self._http_fetch
        self._cache = {}
        self._lock = threading.Lock()

    def _http_fetch(self, path, accept, max_bytes):
        req = urllib.request.Request(self.base + path, headers={
            'Accept': accept,
            'User-Agent': 'Litepolis-Permavault/1.0',
        })
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                body = resp.read(max_bytes + 1)
                status = resp.status
        except urllib.error.HTTPError as err:
            body = err.read(max_bytes + 1)
            status = err.code
        if len(body) > max_bytes:
            raise PermavaultError(f'gateway response too large for {path}')
        return status, body

    def fetch(self, path, *, accept='application/json', max_bytes=2_000_000, cache=True):
        key = (path, accept)
        now = time.time()
        if cache:
            with self._lock:
                hit = self._cache.get(key)
                if hit and now - hit[0] < self.ttl:
                    return hit[1]
        result = self._fetcher(path, accept, max_bytes)
        if cache and result[0] in (200, 404):
            with self._lock:
                if len(self._cache) > 4096:
                    self._cache.clear()
                self._cache[key] = (now, result)
        return result

    def json(self, path, **kw):
        status, body = self.fetch(path, **kw)
        try:
            data = json.loads(body.decode('utf-8')) if body else None
        except (UnicodeDecodeError, json.JSONDecodeError):
            data = {'raw': body[:300].decode('utf-8', 'replace')}
        return status, data

    def name(self, name):
        return self.json('/name/' + urllib.parse.quote(name, safe=''))

    def inscription(self, insc_id):
        return self.json('/inscription/' + insc_id)

    def address(self, address):
        return self.json('/address/' + address, max_bytes=8_000_000)

    def content(self, insc_id, max_bytes=MAX_CHUNK + 4096):
        status, body = self.fetch('/content/' + insc_id, accept='*/*', max_bytes=max_bytes, cache=False)
        return body if status == 200 else None


# --------------------------------------------------------------------------------------------
# NI name rules (mirrors noshi docs/PROTOCOL.md, `name` op)
# --------------------------------------------------------------------------------------------

_BARRED_CHARS = set('/\\@?#:%"<>`')
_BARRED_CODEPOINTS = {0x180E, 0x200B, 0x2060} | set(range(0x202A, 0x202F)) | set(range(0x2066, 0x206A))
# JavaScript String.prototype.trim() set: WhiteSpace + LineTerminator (incl. BOM).
_JS_TRIM = ''.join(chr(c) for c in (
    0x09, 0x0A, 0x0B, 0x0C, 0x0D, 0x20, 0xA0, 0x1680, *range(0x2000, 0x200B), 0x2028, 0x2029,
    0x202F, 0x205F, 0x3000, 0xFEFF))
# Commonly confused ICANN TLDs: a quick offline hint only. The gateway is authoritative.
_COMMON_ICANN = {
    'com', 'net', 'org', 'io', 'ai', 'app', 'xyz', 'dev', 'co', 'me', 'cn', 'info', 'biz', 'top',
    'site', 'online', 'club', 'shop', 'tech', 'store', 'cc', 'tv', 'us', 'uk', 'de', 'jp', 'eth',
}
_COMMON_ICANN.discard('eth')  # .eth is not an ICANN TLD


def normalize_name(text):
    """Return ``(name, None)`` if ``text`` is a NI name body, else ``(None, reason)``."""
    if not isinstance(text, str):
        return None, 'not text'
    s = text.strip(_JS_TRIM)
    s = ''.join(ch.lower() for ch in s)  # per-character lowercase, no context rules
    if not s:
        return None, 'empty'
    if len(s.encode('utf-8')) > 255:
        return None, 'longer than 255 bytes'
    for ch in s:
        cp = ord(ch)
        if ch in _BARRED_CHARS or cp in _BARRED_CODEPOINTS:
            return None, f'barred character {ch!r}'
        if ch.isspace() or unicodedata.category(ch) == 'Cc':
            return None, 'contains whitespace or control characters'
    if s.count('.') != 1:
        return None, 'a name is label.tld (exactly one dot)'
    label, tld = s.split('.')
    if not label or not tld:
        return None, 'empty label or ending'
    if tld in _COMMON_ICANN:
        return None, f'.{tld} is a real-web (ICANN) ending'
    return s, None


def _registration_summary(data):
    reg = (data or {}).get('registration') or {}
    return {
        'id': reg.get('id'),
        'number': reg.get('number'),
        'height': reg.get('height'),
        'owner': reg.get('owner'),
    }


def check_names(raw_names, gateway, *, max_names=200):
    """Check a list of names against NI rules + the gateway's first-is-first registry."""
    names = []
    for part in raw_names:
        for piece in re.split(r'[\s,，;；]+', part or ''):
            if piece:
                names.append(piece)
    if not names:
        raise PermavaultError('no names given')
    if len(names) > max_names:
        raise PermavaultError(f'at most {max_names} names per request')

    def one(raw):
        name, reason = normalize_name(raw)
        row = {'input': raw, 'name': name}
        if name is None:
            row.update(status='invalid', reason=reason)
            return row
        try:
            status, data = gateway.name(name)
        except (OSError, PermavaultError) as err:
            row.update(status='error', reason=f'gateway unreachable: {err}')
            return row
        if status == 200 and (data or {}).get('status') == 'registered':
            row.update(status='registered', registration=_registration_summary(data),
                       points_to=(data or {}).get('set'), history_len=len((data or {}).get('history') or []))
        elif status == 404:
            row.update(status='available')
        elif status == 400:
            row.update(status='invalid', reason=(data or {}).get('raw') or 'rejected by gateway')
        else:
            row.update(status='error', reason=f'gateway HTTP {status}')
        return row

    with ThreadPoolExecutor(max_workers=6) as pool:
        rows = list(pool.map(one, names))
    summary = {k: sum(1 for r in rows if r['status'] == k) for k in ('registered', 'available', 'invalid', 'error')}
    return {'gateway': gateway.base, 'rule': 'NI name: plain-text label.tld, first-is-first, no activation height',
            'summary': summary, 'names': rows}


def names_held_by(address, gateway, *, max_inscriptions=400):
    """List name inscriptions an address holds and whether each is the *first* (valid) one."""
    address = (address or '').strip()
    if not ADDRESS_RE.match(address):
        raise PermavaultError('not a Litecoin address')
    status, data = gateway.address(address)
    if status != 200 or not isinstance(data, dict):
        raise PermavaultError(f'gateway could not read address (HTTP {status})')
    ids = [i for i in (data.get('inscriptions') or []) if INSCRIPTION_ID_RE.match(i)]
    truncated = len(ids) > max_inscriptions
    ids = ids[:max_inscriptions]

    def one(insc_id):
        try:
            st, meta = gateway.inscription(insc_id)
            if st != 200 or not isinstance(meta, dict):
                return None
            ctype = (meta.get('content_type') or '').split(';', 1)[0].strip().lower()
            if ctype != 'text/plain' or (meta.get('content_length') or 0) > 600:
                return None
            body = gateway.content(insc_id, max_bytes=2048)
            if body is None:
                return None
            try:
                text = body.decode('utf-8')
            except UnicodeDecodeError:
                return None
            name, _ = normalize_name(text)
            if name is None:
                return None
            st2, reg = gateway.name(name)
            first = _registration_summary(reg) if st2 == 200 else {}
            is_first = first.get('id') == insc_id
            return {
                'name': name,
                'inscription_id': insc_id,
                'inscribed_height': meta.get('height'),
                'verdict': 'valid_first' if is_first else 'later_duplicate',
                'first_registration': first,
            }
        except (OSError, PermavaultError):
            return {'inscription_id': insc_id, 'verdict': 'error'}

    with ThreadPoolExecutor(max_workers=6) as pool:
        found = [r for r in pool.map(one, ids) if r]
    found.sort(key=lambda r: (r.get('verdict') != 'valid_first', r.get('name') or ''))
    return {
        'address': address,
        'gateway': gateway.base,
        'inscriptions_scanned': len(ids),
        'truncated': truncated,
        'valid_first': sum(1 for r in found if r.get('verdict') == 'valid_first'),
        'later_duplicate': sum(1 for r in found if r.get('verdict') == 'later_duplicate'),
        'names': found,
    }


# --------------------------------------------------------------------------------------------
# Fee model (calibrated on a real 396,928-byte Litecoin inscription that paid 99,951 lits @1 lit/vB)
# --------------------------------------------------------------------------------------------

def reveal_vbytes(content_len):
    pushes = math.ceil(content_len / 520) if content_len else 0
    return math.ceil((content_len + 3 * pushes + 100) / 4) + REVEAL_BASE_VBYTES


def quote_sizes(sizes, *, fee_rate=1.0, postage_lits=DEFAULT_POSTAGE_LITS, ltc_usd=None):
    if fee_rate <= 0 or fee_rate > 1000:
        raise PermavaultError('fee rate must be between 0 and 1000 lit/vB')
    vbytes = sum(reveal_vbytes(s) + COMMIT_VBYTES for s in sizes)
    fee_lits = math.ceil(vbytes * fee_rate)
    postage_total = postage_lits * len(sizes)
    weight = vbytes * 4
    blocks = max(1, math.ceil(weight / (LITECOIN_BLOCK_WEIGHT * 0.5)))  # assume we get ~half a block each time
    out = {
        'inscriptions': len(sizes),
        'content_bytes': sum(sizes),
        'vbytes': vbytes,
        'fee_rate_lit_per_vb': fee_rate,
        'network_fee_lits': fee_lits,
        'network_fee_ltc': f'{fee_lits / LITS_PER_LTC:.8f}',
        'postage_lits': postage_total,
        'postage_ltc': f'{postage_total / LITS_PER_LTC:.8f}',
        'postage_note': 'postage stays inside your inscriptions (you keep it), it is not spent',
        'est_blocks': blocks,
        'est_minutes': round(blocks * BLOCK_SECONDS / 60, 1),
    }
    if ltc_usd:
        out['ltc_usd'] = ltc_usd
        out['network_fee_usd'] = round(fee_lits / LITS_PER_LTC * ltc_usd, 2)
        out['usd_per_mb'] = round(out['network_fee_usd'] / max(sum(sizes) / 1e6, 1e-9), 4) if sizes else None
    return out


def quote_bytes(stored_bytes, *, chunk_size=DEFAULT_CHUNK, group_size=DEFAULT_GROUP, fee_rate=1.0,
                postage_lits=DEFAULT_POSTAGE_LITS, ltc_usd=None):
    """Quote archiving ``stored_bytes`` (already compressed/encrypted) incl. parity + manifest."""
    if stored_bytes <= 0:
        raise PermavaultError('size must be positive')
    chunk_size = _check_chunk(chunk_size)
    n = math.ceil(stored_bytes / chunk_size)
    if n > MAX_CHUNKS:
        raise PermavaultError(f'file too large for one manifest (max {MAX_CHUNKS} chunks ≈ {MAX_CHUNKS * chunk_size // 1_000_000} MB)')
    sizes = [chunk_size] * (n - 1) + [stored_bytes - chunk_size * (n - 1)]
    groups = math.ceil(n / group_size) if group_size else 0
    parity_sizes = []
    for g in range(groups):
        parity_sizes.append(max(sizes[g * group_size:(g + 1) * group_size]))
    manifest_size = 400 + 150 * (n + groups)
    q = quote_sizes(sizes + parity_sizes + [manifest_size], fee_rate=fee_rate, postage_lits=postage_lits, ltc_usd=ltc_usd)
    q.update(data_chunks=n, parity_chunks=groups, manifest_bytes_est=manifest_size, chunk_size=chunk_size,
             group_size=group_size, stored_bytes=stored_bytes)
    return q


# --------------------------------------------------------------------------------------------
# Archive engine: pack -> (inscribe with ord) -> finalize manifest -> restore
# --------------------------------------------------------------------------------------------

def _sha(b):
    return hashlib.sha256(b).hexdigest()


def _check_chunk(chunk_size):
    if not (1_000 <= chunk_size <= MAX_CHUNK):
        raise PermavaultError(f'chunk size must be 1,000..{MAX_CHUNK} bytes')
    return chunk_size


def _xor(blocks):
    width = max(len(b) for b in blocks)
    acc = 0
    for b in blocks:
        acc ^= int.from_bytes(b.ljust(width, b'\0'), 'big')
    return acc.to_bytes(width, 'big')


def encode_stored(data, compression):
    if compression == 'auto':
        gz = gzip.compress(data, compresslevel=9, mtime=0)
        return ('gzip', gz) if len(gz) < len(data) * 0.97 else ('none', data)
    if compression == 'gzip':
        return 'gzip', gzip.compress(data, compresslevel=9, mtime=0)
    if compression == 'xz':
        return 'xz', lzma.compress(data, preset=9)
    if compression == 'none':
        return 'none', data
    raise PermavaultError('compression must be auto, gzip, xz or none')


def decode_stored(stored, encoding, expected_size):
    if encoding == 'gzip':
        out = gzip.decompress(stored)
    elif encoding == 'xz':
        out = lzma.decompress(stored)
    elif encoding == 'none':
        out = stored
    else:
        raise PermavaultError(f'unknown encoding {encoding!r}')
    if len(out) != expected_size:
        raise PermavaultError('decoded size mismatch')
    return out


def pack(data, *, name, mime='application/octet-stream', compression='auto', chunk_size=DEFAULT_CHUNK,
         group_size=DEFAULT_GROUP, note=None):
    """Split ``data`` into chunks + XOR parity. Returns ``(plan, chunks, parity)``."""
    if not data:
        raise PermavaultError('empty file')
    chunk_size = _check_chunk(chunk_size)
    if not (0 <= group_size <= 128):
        raise PermavaultError('group size must be 0 (no parity) .. 128')
    encoding, stored = encode_stored(data, compression)
    chunks = [stored[i:i + chunk_size] for i in range(0, len(stored), chunk_size)]
    if len(chunks) > MAX_CHUNKS:
        raise PermavaultError(f'file too large for one manifest (max {MAX_CHUNKS} chunks)')
    parity = []
    if group_size:
        for g in range(0, len(chunks), group_size):
            parity.append(_xor(chunks[g:g + group_size]))
    plan = {
        'p': FORMAT_TAG,
        'v': FORMAT_VERSION,
        'name': str(name)[:200],
        'mime': str(mime)[:100],
        'size': len(data),
        'sha256': _sha(data),
        'encoding': encoding,
        'stored_size': len(stored),
        'stored_sha256': _sha(stored),
        'chunk_size': chunk_size,
        'group_size': group_size,
        'chunks': [{'sha256': _sha(c), 'size': len(c)} for c in chunks],
        'parity': [{'sha256': _sha(p), 'size': len(p)} for p in parity],
    }
    if note:
        plan['note'] = str(note)[:500]
    return plan, chunks, parity


def finalize_manifest(plan, chunk_ids, parity_ids):
    """Attach inscription ids (in plan order) to build the manifest that gets inscribed last."""
    if len(chunk_ids) != len(plan['chunks']) or len(parity_ids) != len(plan['parity']):
        raise PermavaultError('inscription id count does not match the plan')
    for i in list(chunk_ids) + list(parity_ids):
        if not INSCRIPTION_ID_RE.match(i):
            raise PermavaultError(f'bad inscription id: {i}')
    manifest = dict(plan)
    manifest['chunks'] = [dict(c, id=i) for c, i in zip(plan['chunks'], chunk_ids)]
    manifest['parity'] = [dict(p, id=i) for p, i in zip(plan['parity'], parity_ids)]
    return manifest


def parse_manifest(raw):
    try:
        m = json.loads(raw if isinstance(raw, str) else raw.decode('utf-8'))
    except (UnicodeDecodeError, json.JSONDecodeError) as err:
        raise PermavaultError(f'manifest is not JSON: {err}') from None
    if not isinstance(m, dict) or m.get('p') != FORMAT_TAG or m.get('v') != FORMAT_VERSION:
        raise PermavaultError('not a lvault v1 manifest')
    for key in ('size', 'sha256', 'encoding', 'stored_size', 'stored_sha256', 'chunks', 'parity', 'group_size'):
        if key not in m:
            raise PermavaultError(f'manifest missing {key}')
    if len(m['chunks']) > MAX_CHUNKS:
        raise PermavaultError('manifest lists too many chunks')
    return m


def manifest_summary(m):
    return {
        'name': m.get('name'), 'mime': m.get('mime'), 'size': m['size'], 'sha256': m['sha256'],
        'encoding': m['encoding'], 'stored_size': m['stored_size'], 'data_chunks': len(m['chunks']),
        'parity_chunks': len(m['parity']), 'group_size': m['group_size'], 'note': m.get('note'),
    }


def restore(manifest, fetch, *, workers=4):
    """Rebuild a file. ``fetch(entry) -> bytes|None`` gets a chunk by manifest entry.

    Returns ``(data, report)``. Raises if the file can't be rebuilt bit-exact.
    """
    m = manifest
    entries = m['chunks']

    def get(entry):
        try:
            b = fetch(entry)
        except (OSError, PermavaultError):
            b = None
        if b is None or len(b) != entry['size'] or _sha(b) != entry['sha256']:
            return None
        return b

    with ThreadPoolExecutor(max_workers=workers) as pool:
        got = list(pool.map(get, entries))
    missing = [i for i, b in enumerate(got) if b is None]
    repaired = []
    gs = m['group_size']
    for i in missing:
        if not gs:
            break
        g = i // gs
        members = range(g * gs, min((g + 1) * gs, len(entries)))
        if sum(1 for j in members if got[j] is None) != 1 or g >= len(m['parity']):
            continue
        par = get(m['parity'][g])
        if par is None:
            continue
        rebuilt = _xor([par] + [got[j] for j in members if j != i])[:entries[i]['size']]
        if _sha(rebuilt) == entries[i]['sha256']:
            got[i] = rebuilt
            repaired.append(i)
    still = [i for i, b in enumerate(got) if b is None]
    report = {'data_chunks': len(entries), 'fetched_ok': len(entries) - len(missing),
              'repaired': repaired, 'unrecoverable': still}
    if still:
        raise PermavaultError(f'{len(still)} chunk(s) missing and not repairable: {still[:10]}')
    stored = b''.join(got)
    if len(stored) != m['stored_size'] or _sha(stored) != m['stored_sha256']:
        raise PermavaultError('stored stream hash mismatch')
    data = decode_stored(stored, m['encoding'], m['size'])
    if _sha(data) != m['sha256']:
        raise PermavaultError('final file hash mismatch')
    report.update(sha256=m['sha256'], size=m['size'], verified=True)
    return data, report


def restore_from_gateway(manifest_id, gateway, *, max_size=50_000_000):
    if not INSCRIPTION_ID_RE.match(manifest_id or ''):
        raise PermavaultError('not an inscription id')
    raw = gateway.content(manifest_id, max_bytes=1_000_000)
    if raw is None:
        raise PermavaultError('manifest inscription not found on gateway')
    m = parse_manifest(raw)
    if m['size'] > max_size:
        raise PermavaultError(f'file is {m["size"]:,} bytes; web restore limit is {max_size:,} (use the CLI)')

    def fetch(entry):
        if not INSCRIPTION_ID_RE.match(entry.get('id') or ''):
            return None
        return gateway.content(entry['id'])

    data, report = restore(m, fetch)
    report['manifest_id'] = manifest_id
    return m, data, report


# --------------------------------------------------------------------------------------------
# Local package export (for `ord wallet batch`) and CLI
# --------------------------------------------------------------------------------------------

def write_package(out_dir, plan, chunks, parity, *, fee_rate=1.0, postage_lits=DEFAULT_POSTAGE_LITS):
    out = Path(out_dir)
    (out / 'chunks').mkdir(parents=True, exist_ok=True)
    (out / 'parity').mkdir(parents=True, exist_ok=True)
    files = []
    for i, c in enumerate(chunks):
        p = out / 'chunks' / f'{i:06d}.bin'
        p.write_bytes(c)
        files.append(f'chunks/{i:06d}.bin')
    for g, par in enumerate(parity):
        p = out / 'parity' / f'{g:06d}.bin'
        p.write_bytes(par)
        files.append(f'parity/{g:06d}.bin')
    (out / 'plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=1))
    lines = ['# ord wallet batch --fee-rate %s --batch ord-batch.yaml' % fee_rate,
             'mode: separate-outputs', f'postage: {postage_lits}', 'inscriptions:']
    lines += [f'- file: {f}' for f in files]
    (out / 'ord-batch.yaml').write_text('\n'.join(lines) + '\n')
    q = quote_sizes([len(c) for c in chunks] + [len(p) for p in parity], fee_rate=fee_rate, postage_lits=postage_lits)
    (out / '说明-README.txt').write_text(
        '莱特永久档案包 / Litepolis permanent archive package\n\n'
        f'文件: {plan["name"]}  原始大小 {plan["size"]:,} 字节  存储大小 {plan["stored_size"]:,} 字节\n'
        f'数据块 {len(chunks)} 个 + 备份块 {len(parity)} 个；每组 {plan["group_size"]} 块里丢 1 块也能补回来。\n'
        f'预计网络手续费 {q["network_fee_ltc"]} LTC（按 {fee_rate} lit/vB），另有 {q["postage_ltc"]} LTC 押在铭文里（还是你的）。\n\n'
        '步骤:\n'
        '1. 用你自己的 ord（莱特币版）钱包执行: ord wallet batch --fee-rate 1 --batch ord-batch.yaml > ord-output.json\n'
        '2. 生成最终清单: python3 -m litesight.permavault finalize --plan plan.json --ord-output ord-output.json --out manifest.json\n'
        '3. 再把 manifest.json 单独刻上去（ord wallet inscribe --file manifest.json），它的铭文编号就是这个文件的“永久地址”。\n'
        '4. 任何人用这个编号都能还原: python3 -m litesight.permavault restore <清单铭文编号> --out 还原的文件\n'
    )
    return files, q


def _ids_from_ord_output(path, expected):
    data = json.loads(Path(path).read_text())
    items = data.get('inscriptions') if isinstance(data, dict) else data
    ids = [(it.get('id') or it.get('inscription')) if isinstance(it, dict) else it for it in (items or [])]
    if len(ids) != expected:
        raise PermavaultError(f'ord output lists {len(ids)} inscriptions, expected {expected}')
    return ids


_MARKET_CACHE = {}


def _cached_public_json(url, ttl=600, timeout=6):
    hit = _MARKET_CACHE.get(url)
    if hit and time.time() - hit[0] < ttl:
        return hit[1]
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Litepolis/1.0'})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = json.loads(r.read(8192))
    except Exception:  # noqa: BLE001 - optional enrichment only
        return None
    _MARKET_CACHE[url] = (time.time(), data)
    return data


def ltc_usd_price():
    """Best-effort LTC/USD from litecoinspace.org (None on failure)."""
    data = _cached_public_json('https://litecoinspace.org/api/v1/prices')
    try:
        return float(data['USD'])
    except (TypeError, KeyError, ValueError):
        return None


def live_fee_rate():
    """Best-effort 'half hour' Litecoin fee rate in lit/vB (falls back to 1)."""
    data = _cached_public_json('https://litecoinspace.org/api/v1/fees/recommended')
    try:
        return max(1.0, float(data['halfHourFee']))
    except (TypeError, KeyError, ValueError):
        return 1.0


def main(argv=None):
    ap = argparse.ArgumentParser(prog='python3 -m litesight.permavault', description=__doc__.split('\n')[0])
    sub = ap.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('names', help='check names, e.g. 888.ltc whale.ltc')
    s.add_argument('names', nargs='+')
    s = sub.add_parser('held', help='list names an address holds and whether each is first')
    s.add_argument('address')
    s = sub.add_parser('quote', help='quote archiving a file')
    s.add_argument('file', type=Path)
    s.add_argument('--fee-rate', type=float, default=1.0)
    s = sub.add_parser('pack', help='split a file into an ord batch package')
    s.add_argument('file', type=Path)
    s.add_argument('--out', type=Path, required=True)
    s.add_argument('--compression', default='auto', choices=('auto', 'gzip', 'xz', 'none'))
    s.add_argument('--group', type=int, default=DEFAULT_GROUP)
    s.add_argument('--chunk', type=int, default=DEFAULT_CHUNK)
    s.add_argument('--mime', default='application/octet-stream')
    s.add_argument('--note')
    s.add_argument('--fee-rate', type=float, default=1.0)
    s = sub.add_parser('finalize', help='attach inscription ids to plan.json -> manifest.json')
    s.add_argument('--plan', type=Path, required=True)
    s.add_argument('--ord-output', type=Path, required=True)
    s.add_argument('--out', type=Path, required=True)
    s = sub.add_parser('restore', help='rebuild a file from its manifest inscription id')
    s.add_argument('manifest_id')
    s.add_argument('--out', type=Path, required=True)
    s = sub.add_parser('restore-local', help='rebuild from a local package directory (offline test)')
    s.add_argument('package', type=Path)
    s.add_argument('--out', type=Path, required=True)
    for p in sub.choices.values():
        p.add_argument('--gateway', default=DEFAULT_GATEWAY)
    a = ap.parse_args(argv)
    gw = Gateway(a.gateway)

    def show(obj):
        print(json.dumps(obj, ensure_ascii=False, indent=1))

    if a.cmd == 'names':
        show(check_names(a.names, gw))
    elif a.cmd == 'held':
        show(names_held_by(a.address, gw))
    elif a.cmd == 'quote':
        data = a.file.read_bytes()
        enc, stored = encode_stored(data, 'auto')
        q = quote_bytes(len(stored), fee_rate=a.fee_rate, ltc_usd=ltc_usd_price())
        q.update(original_bytes=len(data), encoding=enc)
        show(q)
    elif a.cmd == 'pack':
        plan, chunks, parity = pack(a.file.read_bytes(), name=a.file.name, mime=a.mime, compression=a.compression,
                                    chunk_size=a.chunk, group_size=a.group, note=a.note)
        files, q = write_package(a.out, plan, chunks, parity, fee_rate=a.fee_rate)
        show({'package': str(a.out), 'files': len(files), 'quote': q})
    elif a.cmd == 'finalize':
        plan = json.loads(a.plan.read_text())
        ids = _ids_from_ord_output(a.ord_output, len(plan['chunks']) + len(plan['parity']))
        m = finalize_manifest(plan, ids[:len(plan['chunks'])], ids[len(plan['chunks']):])
        a.out.write_text(json.dumps(m, ensure_ascii=False, separators=(',', ':')))
        show({'manifest': str(a.out), 'bytes': a.out.stat().st_size})
    elif a.cmd == 'restore':
        m, data, report = restore_from_gateway(a.manifest_id, gw, max_size=10**10)
        a.out.write_bytes(data)
        show(report)
    elif a.cmd == 'restore-local':
        plan = json.loads((a.package / 'plan.json').read_text())
        files = {e['sha256']: e for e in plan['chunks'] + plan['parity']}
        by_hash = {}
        for f in list((a.package / 'chunks').glob('*.bin')) + list((a.package / 'parity').glob('*.bin')):
            b = f.read_bytes()
            if _sha(b) in files:
                by_hash[_sha(b)] = b
        data, report = restore(plan, lambda e: by_hash.get(e['sha256']))
        a.out.write_bytes(data)
        show(report)


if __name__ == '__main__':
    main()
