"""End-to-end tests for Litepolis V8.0 MarketEngine, real BIP-174 PSBTs, LiteID, Scrypt Mining & Partner Portal."""
import base64
import json
from pathlib import Path
import tempfile
import unittest

from litesight import api, live_hub, market_engine, permavault


class V8StubGateway(permavault.Gateway):
    def __init__(self):
        super().__init__(base='https://mock.noshi', fetcher=self._fetch)

    def _fetch(self, path, accept, max_bytes):
        insc_id = 'a' * 64 + 'i0'
        if path == '/name/888.ltc':
            return 200, json.dumps({
                'status': 'registered',
                'name': '888.ltc',
                'registration': {
                    'id': insc_id,
                    'number': 536731,
                    'height': 2468916,
                    'owner': 'ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce',
                },
            }).encode()
        if path == '/outputs/ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq':
            # Clean wallet with 0.50 LTC pure spendable UTXO + 1 protected inscription UTXO
            return 200, json.dumps([
                {
                    'outpoint': '1' * 64 + ':0',
                    'value': 50_000_000,
                    'confirmations': 20,
                    'inscriptions': [],
                    'runes': {},
                    'spent': False,
                },
                {
                    'outpoint': '2' * 64 + ':0',
                    'value': 10_000,
                    'confirmations': 100,
                    'inscriptions': [insc_id],
                    'runes': {},
                    'spent': False,
                },
            ]).encode()
        if path == '/outputs/ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce':
            # Wallet where ALL outputs carry protected inscriptions (must block unsafe merge!)
            return 200, json.dumps([
                {
                    'outpoint': '3' * 64 + ':0',
                    'value': 10_000,
                    'confirmations': 500,
                    'inscriptions': [insc_id],
                    'runes': {},
                    'spent': False,
                }
            ]).encode()
        if path.startswith('/address/'):
            return 200, json.dumps({'inscriptions': [insc_id], 'runes_balances': []}).encode()
        if path == f'/inscription/{insc_id}':
            return 200, json.dumps({
                'id': insc_id,
                'height': 2468916,
                'content_type': 'text/plain',
                'content_length': 7,
            }).encode()
        if path == f'/content/{insc_id}':
            return 200, b'888.ltc'
        return 404, b'{"status":"available"}'


class MarketEngineAndV8RoutesTests(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.db_file = Path(self._tmp.name) / 'v8-state.sqlite3'
        self.gw = V8StubGateway()
        self.eng = market_engine.MarketEngine(self.db_file, gateway=self.gw, fetcher_json=lambda *a, **kw: {})
        self._orig_eng = api.MARKET_ENGINE['engine']
        api.MARKET_ENGINE['engine'] = self.eng

    def tearDown(self):
        api.MARKET_ENGINE['engine'] = self._orig_eng
        self._tmp.cleanup()

    def test_persistent_listing_lifecycle_and_orderbook_merge(self):
        st, created = api.route_action('/v1/action/create-listing', {
            'category': 'ltc20',
            'asset_name': 'lite',
            'amount': 2000,
            'price_ltc': 0.20,
            'seller_address': 'ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce',
        })
        self.assertEqual(st, 200)
        lid = created['listing']['listing_id']
        self.assertTrue(base64.b64decode(created['maker_psbt']['psbt_base64']).startswith(b'psbt\xff'))

        # Confirm it appears at top of /v1/live/ltc20-detail!
        st_det, det = api.route_live('/v1/live/ltc20-detail', {'tick': 'lite'})
        self.assertEqual(st_det, 200)
        self.assertEqual(det['cards'][0]['card_id'], lid)
        self.assertTrue(det['cards'][0]['is_user_listing'])

        # Cancel listing and confirm removal
        st_can, _ = api.route_action('/v1/action/cancel-listing', {'listing_id': lid})
        self.assertEqual(st_can, 200)
        st_det2, det2 = api.route_live('/v1/live/ltc20-detail', {'tick': 'lite'})
        self.assertNotEqual(det2['cards'][0]['card_id'], lid)

    def test_real_bip174_atomic_buy_psbt_and_utxo_safety(self):
        # Buyer has 0.50 clean LTC -> should fund with LIVE_MAINNET_FUNDED while leaving inscription UTXO untouched!
        st, res = api.route_action('/v1/action/build-buy-psbt', {
            'buyer_address': 'ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq',
            'feerate_lit_vb': 1,
            'vip': True,
            'items': [
                {'id': 'card-1', 'price_ltc': 0.11, 'seller_address': 'ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce'},
                {'id': 'card-2', 'price_ltc': 0.12, 'seller_address': 'ltc1qrg4ncn27dacgry4rknzadelcpydzk0zdpwzc0q'},
            ],
        })
        self.assertEqual(st, 200)
        self.assertEqual(res['funding_mode'], 'LIVE_MAINNET_FUNDED')
        self.assertAlmostEqual(res['live_clean_balance_ltc'], 0.5)
        raw = base64.b64decode(res['psbt_base64'])
        self.assertTrue(raw.startswith(b'psbt\xff'))
        # Protected UTXO '2'*64 must NOT appear in the unsigned tx inputs!
        self.assertNotIn(bytes.fromhex('2' * 64)[::-1], raw)

        # Safe consolidation PSBT on clean wallet succeeds and locks the 1 protected UTXO
        st_u1, u1 = api.route_action('/v1/action/build-utxo-psbt', {
            'address': 'ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq',
            'feerate_lit_vb': 1,
        })
        self.assertEqual(st_u1, 200)
        self.assertEqual(u1['inputs_merged'], 1)
        self.assertEqual(u1['protected_locked'], 1)

        # Wallet with ONLY protected inscriptions must be safely refused (400)
        st_u2, u2 = api.route_action('/v1/action/build-utxo-psbt', {
            'address': 'ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce',
            'feerate_lit_vb': 1,
        })
        self.assertEqual(st_u2, 400)
        self.assertIn('安全拦截', u2['error'])

    def test_liteid_profiles_inscribe_orders_mining_and_partner_portal(self):
        st_p, saved = api.route_action('/v1/action/save-profile', {
            'handle': 'chikun.ltc',
            'display_name': 'Chikun Store',
            'avatar_emoji': '🐔',
            'ltc_address': 'ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq',
            'bio': 'Official Silver Store',
        })
        self.assertEqual(st_p, 200)
        self.assertIn('litecoin:ltc1qeuekx', saved['profile']['payment_uri'])

        st_ord, ord_res = api.route_action('/v1/action/create-inscribe-order', {
            'mode': 'ltc20',
            'summary': 'LTC-20 MINT $MWEB x 3',
            'recipient': 'ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq',
            'fee_rate': 1,
            'items': ['{"p":"ltc-20","op":"mint","tick":"mweb","amt":"1000"}'] * 3,
        })
        self.assertEqual(st_ord, 200)
        self.assertIn('mode: separate-outputs', ord_res['order']['batch_yaml'])

        # Scrypt mining & Partner portal
        hub = live_hub.LiveHub(gateway=self.gw)
        hub.fetch_price = lambda: {'usd': 42.5}
        hub.fetch_doge_price = lambda: 0.15
        hub.fetch_ltc_chain = lambda: {'hashrate_phs': 2.24, 'difficulty': {'progressPercent': 80.0, 'difficultyChange': 1.2}}
        m = hub.mining_and_mweb_hub(ghs=21.0, power_w=3650, elec_usd=0.06)
        self.assertGreater(m['daily']['doge_coins'], 100)
        self.assertGreater(m['daily']['gross_usd'], m['daily']['elec_cost_usd'])

        pp = hub.partner_portal_hub()
        self.assertEqual(len(pp['contracts']), 3)
        self.assertTrue(any(c['filename'] == 'LitepolisPartnerRegistry.sol' for c in pp['contracts']))
        self.assertGreaterEqual(len(pp['open_apis']), 7)


if __name__ == '__main__':
    unittest.main()
