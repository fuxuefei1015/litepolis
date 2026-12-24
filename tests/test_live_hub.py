"""Unit tests for Litepolis V6.0 UniSat-grade LiveHub & /v1/live/* routes (offline mocked)."""
import json
import unittest

from litesight import api, live_hub, permavault


class StubGateway(permavault.Gateway):
    def __init__(self):
        super().__init__(base='https://mock.noshi', fetcher=self._mock_fetch)

    def _mock_fetch(self, path, accept, max_bytes):
        insc_id = 'a' * 64 + 'i0'
        if path == '/status':
            return 200, json.dumps({
                'inscriptions': 26854458,
                'blessed_inscriptions': 26851422,
                'cursed_inscriptions': 3036,
                'runes': 689,
                'height': 3235619,
            }).encode()
        if path in ('/inscriptions', '/inscriptions/0'):
            return 200, json.dumps({'ids': [insc_id], 'more': True}).encode()
        if path == f'/inscription/{insc_id}':
            return 200, json.dumps({
                'id': insc_id,
                'number': 536731,
                'height': 2468916,
                'address': 'ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce',
                'content_type': 'text/plain;charset=utf-8',
                'content_length': 7,
                'fee': 3175,
                'value': 10000,
            }).encode()
        if path == f'/content/{insc_id}':
            return 200, b'888.ltc'
        if path == '/runes':
            return 200, json.dumps({
                'entries': [['3228830:135', {'number': 688, 'spaced_rune': 'CHIKUN•RUNE', 'symbol': '🐔', 'block': 3228830, 'mints': 42, 'premine': 1000, 'divisibility': 2}]]
            }).encode()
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
        if path.startswith('/outputs/'):
            return 200, json.dumps([
                {'outpoint': 'b' * 64 + ':0', 'value': 50_000_000, 'confirmations': 12, 'inscriptions': [], 'runes': {}, 'spent': False},
                {'outpoint': 'c' * 64 + ':0', 'value': 10_000, 'confirmations': 700, 'inscriptions': [insc_id], 'runes': {}, 'spent': False},
            ]).encode()
        if path.startswith('/address/'):
            return 200, json.dumps({'inscriptions': [insc_id], 'runes_balances': [], 'sat_balance': 50_010_000}).encode()
        return 404, b'{"status":"available"}'


class OfflineLiveHub(live_hub.LiveHub):
    def __init__(self):
        super().__init__(gateway=StubGateway())

    def fetch_price(self):
        return {'live': True, 'source': 'MockGecko', 'usd': 42.5, 'change_24h_pct': 2.1, 'market_cap_usd': 3_300_000_000, 'volume_24h_usd': 180_000_000}

    def fetch_ltc_chain(self):
        return {
            'live': True,
            'source': 'mock-litecoinspace',
            'height': 3_235_619,
            'fees': {'fastestFee': 1, 'halfHourFee': 1, 'hourFee': 1, 'minimumFee': 1},
            'mempool': {'count': 120, 'vsize': 45000},
            'difficulty': {'progressPercent': 96.6, 'difficultyChange': -1.5, 'remainingBlocks': 68},
            'hashrate_phs': 2.52,
            'latest_blocks': [{'height': 3_235_619, 'id': 'b' * 64, 'timestamp': 1798126735, 'tx_count': 88, 'size': 31200}],
        }

    def fetch_litvm_status(self):
        return {'live': True, 'block_number': 84_716_590, 'gas_wei': 10_000_000, 'gas_gwei': 0.01, 'latency_ms': 42, **live_hub.LITVM_CONFIG}

    def fetch_cbltc_supply(self):
        return {'live': True, 'chain': 'Base Mainnet', 'contract': live_hub.CBLTC_CONTRACT, 'supply': 69142.61}

    def _http_json(self, url, *, method='GET', payload=None, timeout=None):
        if '/mempool/recent' in url:
            return [{'txid': 'd' * 64, 'value': 100_000_000, 'fee': 250, 'vsize': 250}]
        if '/address/' in url:
            return {
                'chain_stats': {'funded_txo_sum': 50_010_000, 'spent_txo_sum': 0, 'tx_count': 2},
                'mempool_stats': {'funded_txo_sum': 0, 'spent_txo_sum': 0, 'tx_count': 0},
            }
        raise AssertionError(f'unexpected url {url}')

    def _evm_rpc(self, url, method, params):
        if method == 'eth_getBalance':
            return hex(int(1.5 * 1e18))
        if method == 'eth_getTransactionCount':
            return '0x7'
        if method == 'eth_call':
            return hex(int(2.25 * 1e8))
        raise AssertionError(f'unexpected rpc {method}')


class LiveHubV6Tests(unittest.TestCase):
    def setUp(self):
        self._orig = api.LIVE_HUB['hub']
        api.LIVE_HUB['hub'] = OfflineLiveHub()

    def tearDown(self):
        api.LIVE_HUB['hub'] = self._orig

    def test_pulse_and_uniscan_explorer(self):
        st, data = api.route_live('/v1/live/pulse', {})
        self.assertEqual(st, 200)
        self.assertEqual(data['ord_status']['total_inscriptions'], 26854458)

        st_exp, exp = api.route_live('/v1/live/explorer', {'page': '0'})
        self.assertEqual(st_exp, 200)
        self.assertEqual(len(exp['inscriptions']['items']), 1)
        self.assertEqual(exp['inscriptions']['items'][0]['kind_badge'], '.ltc 域名')
        self.assertEqual(len(exp['runes']['entries']), 1)

        st_ins, ins_det = api.route_live('/v1/live/inscription', {'id': 'a' * 64 + 'i0'})
        self.assertEqual(st_ins, 200)
        self.assertEqual(ins_det['full_text'], '888.ltc')

    def test_ltc20_board_detail_preflight_and_collections(self):
        st_b, board = api.route_live('/v1/live/ltc20', {'filter': 'minting'})
        self.assertEqual(st_b, 200)
        self.assertEqual(len(board['tokens']), 4)

        st_d, det = api.route_live('/v1/live/ltc20-detail', {'tick': 'lite'})
        self.assertEqual(st_d, 200)
        self.assertEqual(len(det['cards']), 12)
        self.assertTrue(det['consensus_audit']['verified'])

        st_pf_bad, pf_bad = api.route_live('/v1/live/ltc20-preflight', {'op': 'mint', 'tick': 'lite', 'amt': '1000'})
        self.assertEqual(st_pf_bad, 200)
        self.assertFalse(pf_bad['ok'])

        st_pf_ok, pf_ok = api.route_live('/v1/live/ltc20-preflight', {'op': 'mint', 'tick': 'mweb', 'amt': '1000', 'repeat': '5'})
        self.assertEqual(st_pf_ok, 200)
        self.assertTrue(pf_ok['ok'])
        self.assertEqual(pf_ok['total_minted'], 5000)

        st_mc, mc = api.route_live('/v1/live/market-collections', {})
        self.assertEqual(st_mc, 200)
        self.assertGreaterEqual(len(mc['domains']), 10)
        self.assertEqual(len(mc['collections']), 3)

    def test_inswap_amm_and_utxo_guard_wallet(self):
        st_sw, sw = api.route_live('/v1/live/inswap-quote', {'pool': 'wlite-zkltc', 'side': 'BUY', 'amount': '2.0', 'vip': '1'})
        self.assertEqual(st_sw, 200)
        self.assertEqual(sw['fee_pct'], 0.15)
        self.assertGreater(sw['amount_out'], 15000)

        st_w, w = api.route_live('/v1/live/wallet', {'q': '888.ltc'})
        self.assertEqual(st_w, 200)
        self.assertEqual(w['kind'], 'ltc_mainnet')
        self.assertEqual(w['utxo_guard']['safe_count'], 1)
        self.assertEqual(w['utxo_guard']['protected_count'], 1)
        self.assertAlmostEqual(w['utxo_guard']['safe_spendable_ltc'], 0.5)

        st_mb, mb = api.route_live('/v1/live/wallet', {'q': '888.ltc, 0x000000000000000000000000000000000000dEaD'})
        self.assertEqual(st_mb, 200)
        self.assertEqual(mb['kind'], 'multi_bundle')
        self.assertEqual(mb['count'], 2)


if __name__ == '__main__':
    unittest.main()
