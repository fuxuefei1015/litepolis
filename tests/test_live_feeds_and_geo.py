import json
from pathlib import Path
import unittest
from unittest import mock

from litesight import ai_geo, earn, live_feeds, macro


class LiveFeedsAndProductV13Tests(unittest.TestCase):
    def test_uns_abi_encode_and_decode_roundtrip(self):
        calldata = live_feeds._encode_uns_get_many(['crypto.LTC.address', 'crypto.ETH.address'], 123456)
        self.assertTrue(calldata.startswith('0x1bd8cc1a'))

        # Craft ABI-encoded string[] = ["ltc1qtestaddr123", ""]
        s1 = b'ltc1qtestaddr123'
        s1_pad = s1.ljust(32, b'\x00')
        # offset to array=0x20, count=2, offset0=0x40, offset1=0x80, len0=16, data0, len1=0
        abi_hex = (
            '0x'
            + f'{32:064x}'
            + f'{2:064x}'
            + f'{64:064x}'
            + f'{128:064x}'
            + f'{len(s1):064x}'
            + s1_pad.hex()
            + f'{0:064x}'
        )
        decoded = live_feeds._decode_abi_string_array(abi_hex)
        self.assertEqual(decoded, ['ltc1qtestaddr123', ''])

    def test_earn_vaults_mark_pre_mainnet_simulator_honestly(self):
        with mock.patch.object(live_feeds, 'fetch_live_yield_pools', return_value={'live': True, 'pools': [{'symbol': 'CBLTC', 'tvl_usd': 1500000, 'apy_pct': 2.5}], 'pool_count': 1}):
            res = earn.list_vaults(include_live_pools=True)
        self.assertTrue(res['non_custodial'])
        self.assertIn('live_mainnet_pools', res)
        self.assertEqual(res['live_mainnet_pools']['pool_count'], 1)
        for v in res['vaults']:
            self.assertEqual(v['status'], 'PRE_MAINNET_SIMULATOR')
            self.assertFalse(v['is_live_contract'])
            self.assertFalse(v['audited'])

    def test_macro_enriches_institutional_quotes(self):
        fake_quotes = {
            'live': True,
            'source': 'Yahoo Finance',
            'updated_at': 1798500000,
            'quotes': {
                'LTCC': {'symbol': 'LTCC', 'price_usd': 9.61, 'change_pct': -1.25, 'live': True},
                'LITS': {'symbol': 'LITS', 'price_usd': 0.724, 'change_pct': 3.1, 'live': True},
            },
        }
        with mock.patch.object(live_feeds, 'fetch_institutional_quotes', return_value=fake_quotes):
            eco = macro.ecosystem_intelligence(include_live=True)
        self.assertEqual(eco['provenance'], 'live_market_enriched')
        ltcc = next(x for x in eco['institutional'] if x['id'] == 'canary-ltcc')
        self.assertEqual(ltcc['live_quote']['price_usd'], 9.61)

    def test_ai_geo_mcp_7_tools_and_markdown_mirrors(self):
        card = ai_geo.build_mcp_server_card()
        names = [t['name'] for t in card['tools']]
        self.assertEqual(len(names), 7)
        self.assertIn('litecoin_live_yield_and_etf', names)
        self.assertIn('litecoin_resolve_ltc_name', names)

        spec = ai_geo.build_openapi_spec()
        self.assertIn('/health', spec['paths'])
        self.assertIn('/v1/live/yield-pools', spec['paths'])
        self.assertIn('/v1/live/institutional', spec['paths'])

        md = ai_geo.build_markdown_mirror('earn')
        self.assertIn('7 free tools', md)
        llms_full = ai_geo.build_llms_full_txt()
        self.assertIn('litecoin_live_yield_and_etf', llms_full)

    def test_index_html_removed_embedded_private_key_wallet_scripts(self):
        root = Path(__file__).resolve().parent.parent
        html = (root / 'web' / 'index.html').read_text(encoding='utf-8')
        self.assertNotIn('/wallet-ext/bip39_words.js', html)
        self.assertNotIn('/wallet-ext/crypto_core.js', html)
        self.assertNotIn('/wallet-ext/popup.js', html)
        self.assertNotIn('lwDrawerBackdrop', html)

    def test_live_hub_singleflight_cache_deduplicates_burst(self):
        from concurrent.futures import ThreadPoolExecutor
        import time
        from litesight.live_hub import LiveHub

        hub = LiveHub()
        calls = {'n': 0}

        def slow_loader():
            calls['n'] += 1
            time.sleep(0.08)
            return {'ok': True, 'n': calls['n']}

        with ThreadPoolExecutor(max_workers=8) as pool:
            res = list(pool.map(lambda _: hub._cached('burst_key', 60, slow_loader), range(8)))
        self.assertEqual(calls['n'], 1)
        self.assertTrue(all(r['ok'] for r in res))

    def test_litvm_airdrop_readiness_scoring(self):
        from litesight.live_hub import LiveHub

        hub = LiveHub()
        with mock.patch.object(hub, 'fetch_price', return_value={'usd': 40.0}):
            def fake_rpc(url, method, params):
                if method == 'eth_getBalance':
                    return hex(int(1.5 * 1e18))
                if method == 'eth_getTransactionCount':
                    return hex(25)
                if method == 'eth_call':
                    return hex(int(2.0 * 1e8))
                return '0x0'

            with mock.patch.object(hub, '_evm_rpc', side_effect=fake_rpc):
                out = hub._scan_evm_address('0x1111111111111111111111111111111111111111')
        ar = out['airdrop_readiness']
        self.assertEqual(ar['score'], 100)
        self.assertEqual(ar['grade'], 'S')
        self.assertEqual(ar['passed_count'], 5)


if __name__ == '__main__':
    unittest.main()
