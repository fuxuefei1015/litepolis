"""Unit tests for Litepolis V5.0 LiveHub & /v1/live/* routes (offline mocked)."""
import unittest

from litesight import api, live_hub, permavault


class StubGateway(permavault.Gateway):
    def __init__(self):
        super().__init__(base='https://mock.noshi', fetcher=self._mock_fetch)

    def _mock_fetch(self, path, accept, max_bytes):
        if path == '/name/888.ltc':
            body = (
                '{"status":"registered","name":"888.ltc",'
                '"registration":{"id":"' + 'a' * 64 + 'i0","number":536731,"height":2468916,'
                '"owner":"ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce"}}'
            ).encode('utf-8')
            return 200, body
        if path.startswith('/address/'):
            return 200, b'{"inscriptions":[],"runes_balances":[],"sat_balance":10000000}'
        return 404, b'{"status":"available"}'


class OfflineLiveHub(live_hub.LiveHub):
    def __init__(self):
        super().__init__(gateway=StubGateway())

    def fetch_price(self):
        return {
            'live': True,
            'source': 'MockGecko',
            'usd': 42.5,
            'change_24h_pct': 2.1,
            'market_cap_usd': 3_300_000_000,
            'volume_24h_usd': 180_000_000,
        }

    def fetch_ltc_chain(self):
        return {
            'live': True,
            'source': 'mock-litecoinspace',
            'height': 3_235_615,
            'fees': {'fastestFee': 1, 'halfHourFee': 1, 'hourFee': 1, 'minimumFee': 1},
            'mempool': {'count': 120, 'vsize': 45000},
            'difficulty': {'progressPercent': 96.6, 'difficultyChange': -1.5, 'remainingBlocks': 68},
            'hashrate_phs': 2.52,
            'latest_blocks': [
                {'height': 3_235_615, 'id': 'b' * 64, 'timestamp': 1798126735, 'tx_count': 88, 'size': 31200}
            ],
        }

    def fetch_litvm_status(self):
        return {
            'live': True,
            'block_number': 84_716_590,
            'gas_wei': 10_000_000,
            'gas_gwei': 0.01,
            'latency_ms': 42,
            **live_hub.LITVM_CONFIG,
        }

    def fetch_cbltc_supply(self):
        return {
            'live': True,
            'chain': 'Base Mainnet',
            'contract': live_hub.CBLTC_CONTRACT,
            'supply': 69142.61,
        }

    def _http_json(self, url, *, method='GET', payload=None, timeout=None):
        if '/utxo' in url:
            return [{'txid': 'c' * 64, 'vout': 0, 'value': 100_000_000}]
        if '/address/' in url:
            return {
                'chain_stats': {'funded_txo_sum': 150_000_000, 'spent_txo_sum': 50_000_000, 'tx_count': 4},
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


class LiveHubRouteTests(unittest.TestCase):
    def setUp(self):
        self._orig = api.LIVE_HUB['hub']
        api.LIVE_HUB['hub'] = OfflineLiveHub()

    def tearDown(self):
        api.LIVE_HUB['hub'] = self._orig

    def test_pulse_and_halving_math(self):
        st, data = api.route_live('/v1/live/pulse', {})
        self.assertEqual(st, 200)
        self.assertEqual(data['halving']['current_height'], 3_235_615)
        self.assertEqual(data['halving']['blocks_remaining'], 124_385)
        self.assertEqual(data['litvm']['block_number'], 84_716_590)
        self.assertAlmostEqual(data['cbltc']['supply'], 69142.61)

    def test_litvm_and_inscriptions_routes(self):
        st1, lv = api.route_live('/v1/live/litvm', {})
        self.assertEqual(st1, 200)
        self.assertGreaterEqual(len(lv['apps']), 5)
        self.assertEqual(len(lv['quests']), 5)

        st2, ins = api.route_live('/v1/live/inscriptions', {})
        self.assertEqual(st2, 200)
        self.assertEqual(ins['tokens'][0]['ticker'], 'lite')

    def test_domain_and_wallet_scans(self):
        st_dom, dom = api.route_live('/v1/live/domain', {'names': '888.ltc'})
        self.assertEqual(st_dom, 200)
        self.assertEqual(dom['names'][0]['status'], 'registered')

        st_w1, w1 = api.route_live('/v1/live/wallet', {'q': '888.ltc'})
        self.assertEqual(st_w1, 200)
        self.assertEqual(w1['kind'], 'ltc_mainnet')
        self.assertAlmostEqual(w1['balance']['confirmed_ltc'], 1.0)
        self.assertEqual(w1['vip']['level'], 'gold')

        st_w2, w2 = api.route_live('/v1/live/wallet', {'q': '0x000000000000000000000000000000000000dEaD'})
        self.assertEqual(st_w2, 200)
        self.assertEqual(w2['kind'], 'evm_l2')
        self.assertAlmostEqual(w2['litvm']['zkltc_balance'], 1.5)
        self.assertAlmostEqual(w2['base']['cbltc_balance'], 2.25)

    def test_invalid_wallet_returns_400(self):
        st, err = api.route_live('/v1/live/wallet', {'q': 'not-an-address'})
        self.assertEqual(st, 400)
        self.assertIn('error', err)


if __name__ == '__main__':
    unittest.main()
