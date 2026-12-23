"""Hardened loopback-only read-only Litecoin Core RPC client and blk*.dat file streamer."""
import base64
import http.client
import json
from pathlib import Path
import re
import struct
from urllib.parse import urlsplit

from .config import ConsensusError, HASH64_RE, NETWORK_MAGIC, require
from .wire import MAX_BLOCK_BYTES

LOOPBACK_RE = re.compile(r'http://(127\.0\.0\.1|\[::1\]):([0-9]{1,5})/?\Z')
HEX_RE = re.compile(r'(?:[0-9a-f]{2})+\Z')
MAX_RPC_RESPONSE = 32 * 1024 * 1024


class ReadOnlyCoreRPC:
    """Strictly allowlisted loopback-only Litecoin Core RPC client (never accesses wallet RPCs)."""

    ALLOWLIST = {'getblockchaininfo': 0, 'getblockhash': 1, 'getblock': 2}

    def __init__(self, url, cookie_path, *, timeout=15):
        m = LOOPBACK_RE.fullmatch(url or '')
        if not m or not 1 <= int(m.group(2)) <= 65535:
            raise ConsensusError('explicit loopback HTTP RPC URL required (127.0.0.1 or ::1)')
        self.url = f'http://{m.group(1)}:{int(m.group(2))}'
        self.cookie_path = Path(cookie_path)
        self.timeout = timeout

    def _auth_header(self):
        raw = self.cookie_path.read_bytes().strip()
        user, sep, pwd = raw.partition(b':')
        require(bool(sep and user and pwd), 'invalid Litecoin Core .cookie file')
        return 'Basic ' + base64.b64encode(raw).decode('ascii')

    def get(self, method, params=None):
        params = [] if params is None else params
        require(method in self.ALLOWLIST and isinstance(params, list) and len(params) == self.ALLOWLIST[method], 'RPC disallowed')
        if method == 'getblockhash':
            require(type(params[0]) is int and params[0] >= 0, 'invalid block height')
        elif method == 'getblock':
            require(isinstance(params[0], str) and HASH64_RE.fullmatch(params[0]) and params[1] in (0, 1), 'invalid getblock params')

        ep = urlsplit(self.url)
        body = json.dumps({'jsonrpc': '1.0', 'id': 'litesight', 'method': method, 'params': params}).encode('utf-8')
        conn = http.client.HTTPConnection(ep.hostname, ep.port, timeout=self.timeout)
        try:
            conn.request(
                'POST', '/', body=body,
                headers={'Authorization': self._auth_header(), 'Content-Type': 'application/json', 'Connection': 'close'},
            )
            res = conn.getresponse()
            require(res.status == 200, f'RPC HTTP {res.status}')
            data = res.read(MAX_RPC_RESPONSE + 1)
            require(len(data) <= MAX_RPC_RESPONSE, 'RPC response exceeded 32 MiB cap')
            parsed = json.loads(data.decode('utf-8'))
        finally:
            conn.close()

        require(isinstance(parsed, dict) and parsed.get('error') is None and 'result' in parsed, 'RPC returned error')
        if method == 'getblock' and params[1] == 0:
            require(isinstance(parsed['result'], str) and HEX_RE.fullmatch(parsed['result']), 'invalid raw block hex')
        return parsed['result']

    def status(self):
        info = self.get('getblockchaininfo')
        return {k: info.get(k) for k in ('chain', 'blocks', 'headers', 'bestblockhash', 'initialblockdownload', 'pruned')}


def iter_blk_dat(path, network='main'):
    """Stream raw serialized blocks from a local Litecoin Core `blkNNNNN.dat` file."""
    require(network in NETWORK_MAGIC, 'unknown network')
    magic = NETWORK_MAGIC[network]
    with Path(path).open('rb') as f:
        while True:
            hdr = f.read(8)
            if len(hdr) < 8 or hdr[:4] == b'\x00\x00\x00\x00':
                break
            require(hdr[:4] == magic, 'blk.dat network magic mismatch')
            size = struct.unpack('<I', hdr[4:8])[0]
            require(81 <= size <= MAX_BLOCK_BYTES, 'blk.dat block size out of bounds')
            raw = f.read(size)
            require(len(raw) == size, 'truncated blk.dat block')
            yield raw
