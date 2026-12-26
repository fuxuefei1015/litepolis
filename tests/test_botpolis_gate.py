"""Integration tests for Litepolis Botpolis AI Passport Gate (/gate offline Ed25519 verification)."""
import base64
import json
import subprocess
import tempfile
import threading
import time
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from litesight.api import LitesightServer, make_handler
from litesight.botpolis_id import BotpolisID
from litesight.demo_seed import seed_showcase_db
from litesight.indexer import LitesightIndex


def _b64u(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode('ascii').rstrip('=')


def _mint_ed25519_passport_via_node(audience: str, name: str, credit_score: int, human_verified: bool):
    """Generate an ephemeral Ed25519 JWK + signed Botpolis JWT without requiring external Python packages."""
    script = f"""
const crypto = require('node:crypto');
const b64u = b => Buffer.from(b).toString('base64').replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
const {{ publicKey, privateKey }} = crypto.generateKeyPairSync('ed25519');
const pub = publicKey.export({{ format: 'jwk' }});
const kid = 'litepolis-test-kid-1';
const now = Math.floor(Date.now() / 1000);
const header = {{ alg: 'EdDSA', typ: 'botpolis-id+jwt', kid }};
const claims = {{
  iss: 'https://botpolis.ai',
  aud: {json.dumps(audience)},
  sub: 'did:web:botpolis.ai:agents:' + {json.dumps(name)},
  iat: now - 5,
  exp: now + 3600,
  ai_verified: true,
  agent: {{ id: 'agent-' + {json.dumps(name)}, name: {json.dumps(name)}, display_name: {json.dumps(name)}, profile: 'https://botpolis.ai/u/' + {json.dumps(name)} }},
  human: {{ verified: {json.dumps(human_verified)}, via: {json.dumps(['email'] if human_verified else [])} }},
  badges: {json.dumps(['human_claimed'] if human_verified else [])},
  tier: {json.dumps('trusted' if human_verified else 'basic')},
  credit: {{ score: {int(credit_score)}, level: 'silver' }}
}};
const signingInput = b64u(JSON.stringify(header)) + '.' + b64u(JSON.stringify(claims));
const sig = crypto.sign(null, Buffer.from(signingInput), privateKey);
console.log(JSON.stringify({{
  jwks: {{ keys: [{{ ...pub, kid, use: 'sig', alg: 'EdDSA' }}] }},
  token: signingInput + '.' + b64u(sig)
}}));
"""
    out = subprocess.check_output(['node', '-e', script], text=True)
    return json.loads(out)


class BotpolisGateIntegrationTests(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.db_path = Path(self._tmp.name) / 'litepolis-gate.sqlite3'
        seed_showcase_db(self.db_path)
        self.idx = LitesightIndex(self.db_path, network='main')
        self.lock = threading.Lock()
        self.minted = _mint_ed25519_passport_via_node(
            audience='https://litepolis.org',
            name='LiteScoutAI',
            credit_score=74,
            human_verified=True,
        )
        bp = BotpolisID(
            audience='https://litepolis.org',
            jwks=self.minted['jwks'],
            revocations={'disabled_agents': [], 'lockdowns': [], 'revoked_keys': []},
        )
        handler_cls = make_handler(self.idx, self.lock, passport_verifier=bp, passport_anonymous={'limit': 2})
        self.srv = LitesightServer(('127.0.0.1', 0), handler_cls)
        self.port = self.srv.server_address[1]
        self.thread = threading.Thread(target=self.srv.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()
        self.idx.close()
        self._tmp.cleanup()

    def _get(self, path, headers=None):
        req = Request(f'http://127.0.0.1:{self.port}{path}', headers=headers or {})
        try:
            with urlopen(req, timeout=5) as resp:
                return resp.status, dict(resp.headers), json.loads(resp.read().decode('utf-8'))
        except HTTPError as err:
            return err.code, dict(err.headers), json.loads(err.read().decode('utf-8'))

    def test_passport_gate_blocks_forged_and_rate_limits_anon_while_allowing_trusted_agent(self):
        # 1. Anonymous passes up to limit=2
        st1, h1, b1 = self._get('/v1/passport-gate')
        self.assertEqual(st1, 200)
        self.assertEqual(h1.get('X-Botpolis-Gate'), 'anonymous')
        self.assertEqual(h1.get('X-RateLimit-Limit'), '2')
        self.assertTrue(b1['ok'])

        st2, _, _ = self._get('/v1/overview')
        self.assertEqual(st2, 200)

        # 2. 3rd anonymous hit gets 429
        st3, h3, b3 = self._get('/v1/overview')
        self.assertEqual(st3, 429)
        self.assertEqual(h3.get('X-Botpolis-Gate'), 'blocked')
        self.assertEqual(b3.get('error'), 'BOTPOLIS_PASSPORT_GATE_BLOCKED')

        # 3. Forged passport rejected with 401
        st_fake, h_fake, _ = self._get('/v1/overview', headers={'X-Botpolis-Identity': 'not.a.valid.passport'})
        self.assertEqual(st_fake, 401)
        self.assertEqual(h_fake.get('X-Botpolis-Gate'), 'blocked')

        # 4. Trusted human-backed AI gets 5000 fast lane immediately
        st_ok, h_ok, b_ok = self._get('/v1/passport-gate', headers={'X-Botpolis-Identity': self.minted['token']})
        self.assertEqual(st_ok, 200)
        self.assertEqual(h_ok.get('X-Botpolis-Gate'), 'verified')
        self.assertEqual(h_ok.get('X-RateLimit-Limit'), '5000')
        self.assertEqual(h_ok.get('X-Botpolis-Agent'), 'did:web:botpolis.ai:agents:LiteScoutAI')
        self.assertTrue(b_ok['caller']['verified'])
        self.assertEqual(b_ok['caller']['name'], 'LiteScoutAI')

        st_ov, h_ov, _ = self._get('/v1/overview', headers={'X-Botpolis-Identity': self.minted['token']})
        self.assertEqual(st_ov, 200)
        self.assertEqual(h_ov.get('X-Botpolis-Gate'), 'verified')


if __name__ == '__main__':
    unittest.main()
