"""Litesight Read-Only HTTP API & Portal Server (loopback-only by default, GET-only, strict CSP)."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import threading
from urllib.parse import parse_qs, urlsplit

from . import BRAND_NAME, __version__, macro
from .config import GENESIS
from .indexer import LitesightIndex

WEB_DIR = Path(__file__).resolve().parent.parent / 'web'

STATIC_FILES = {
    '/': ('index.html', 'text/html; charset=utf-8'),
    '/style.css': ('style.css', 'text/css; charset=utf-8'),
    '/app.js': ('app.js', 'application/javascript; charset=utf-8'),
}


def route_api(index, path, query):
    """Dispatch read-only `/v1/*` API calls against LitesightIndex."""
    if path == '/v1/overview':
        ov = index.network_overview()
        halv = macro.halving_metrics(ov['tip']['height'], ov['tip']['time'])
        return 200, {
            'brand': BRAND_NAME,
            'version': __version__,
            'read_only': True,
            'signing': False,
            'broadcast': False,
            'overview': ov,
            'halving_summary': {
                'target_height': halv['target_halving_height'],
                'blocks_remaining': halv['blocks_remaining'],
                'days_remaining': halv['days_remaining'],
                'estimated_utc': halv['estimated_halving_utc'],
                'epoch_progress_pct': halv['epoch_progress_pct'],
                'subsidy_now_ltc': halv['current_subsidy_ltc'],
                'subsidy_next_ltc': halv['post_halving_subsidy_ltc'],
                'annual_inflation_now_pct': halv['annual_inflation_now_pct'],
                'annual_inflation_post_pct': halv['annual_inflation_post_pct'],
            },
        }

    if path == '/v1/mweb':
        return 200, index.mweb_analytics(limit=40)

    if path == '/v1/halving':
        h, _, btime = index.tip()
        sim_h = query.get('height')
        use_h = int(sim_h) if (sim_h and sim_h.isdigit()) else h
        return 200, macro.halving_metrics(use_h, btime if use_h == h else None)

    if path == '/v1/ecosystem':
        return 200, macro.ecosystem_intelligence()

    if path == '/v1/artifacts':
        return 200, index.artifacts_directory()

    if path == '/v1/names':
        dom = query.get('domain', '').strip()
        if not dom:
            return 400, {'error': 'domain query parameter required (e.g. ?domain=888.ltc)'}
        res = index.resolve_name(dom)
        if res is None:
            return 404, {'error': f'domain not registered: {dom}'}
        return 200, res

    if path == '/v1/address':
        q = query.get('q', '').strip()
        if not q:
            return 400, {'error': 'query parameter q required (Litecoin address or .ltc/.lite/.lits domain)'}
        try:
            return 200, index.address_profile(q)
        except ValueError as err:
            return 400, {'error': str(err)}

    return 404, {'error': 'API endpoint not found'}


def make_handler(index, lock):
    class LitesightHandler(BaseHTTPRequestHandler):
        server_version = 'LitesightReadOnly/1.0'

        def log_message(self, fmt, *args):
            return

        def _send_bytes(self, status, content_type, body):
            self.send_response(status)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('X-Frame-Options', 'DENY')
            self.send_header(
                'Content-Security-Policy',
                "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'",
            )
            self.end_headers()
            self.wfile.write(body)

        def _send_json(self, status, payload):
            raw = json.dumps(payload, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
            self._send_bytes(status, 'application/json; charset=utf-8', raw)

        def do_POST(self):
            self._send_json(405, {'error': 'Read-only portal: GET requests only'})

        def do_PUT(self):
            self._send_json(405, {'error': 'Read-only portal: GET requests only'})

        def do_DELETE(self):
            self._send_json(405, {'error': 'Read-only portal: GET requests only'})

        def do_GET(self):
            if len(self.path) > 2048:
                self._send_json(414, {'error': 'URI too long'})
                return
            parsed = urlsplit(self.path)
            path = parsed.path
            if path in STATIC_FILES:
                fname, ctype = STATIC_FILES[path]
                fpath = WEB_DIR / fname
                if not fpath.is_file():
                    self._send_json(404, {'error': 'static asset missing'})
                    return
                self._send_bytes(200, ctype, fpath.read_bytes())
                return

            if path.startswith('/v1/'):
                raw_q = parse_qs(parsed.query, keep_blank_values=True)
                flat_q = {k: v[0] for k, v in raw_q.items() if v}
                with lock:
                    status, payload = route_api(index, path, flat_q)
                self._send_json(status, payload)
                return

            self._send_json(404, {'error': 'not found'})

    return LitesightHandler


class LitesightServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--db', type=Path, required=True)
    p.add_argument('--network', choices=tuple(GENESIS), default='main')
    p.add_argument('--host', default='127.0.0.1')
    p.add_argument('--port', type=int, default=8780)
    a = p.parse_args()
    if a.host != '127.0.0.1':
        p.error('bind strictly to 127.0.0.1 and expose publicly via Caddy/Nginx read-only TLS proxy')
    lock = threading.Lock()
    with LitesightIndex(a.db, network=a.network) as idx:
        with LitesightServer((a.host, a.port), make_handler(idx, lock)) as srv:
            print(f'{BRAND_NAME} Read-Only Portal running at http://{a.host}:{a.port}/', flush=True)
            try:
                srv.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == '__main__':
    main()
