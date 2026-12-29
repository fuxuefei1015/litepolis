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

    def test_ai_geo_mcp_10_tools_and_markdown_mirrors(self):
        card = ai_geo.build_mcp_server_card()
        names = [t['name'] for t in card['tools']]
        self.assertEqual(len(names), 10)
        self.assertIn('litecoin_live_yield_and_etf', names)
        self.assertIn('litecoin_cycle_and_whales', names)
        self.assertIn('litecoin_payfi_checkout', names)
        self.assertIn('litecoin_wallet_audit', names)
        self.assertIn('litecoin_resolve_ltc_name', names)

        spec = ai_geo.build_openapi_spec()
        self.assertIn('/health', spec['paths'])
        self.assertIn('/v1/live/mweb', spec['paths'])
        self.assertIn('/v1/live/payfi-quote', spec['paths'])
        self.assertIn('/v1/live/wallet', spec['paths'])
        self.assertIn('/v1/live/yield-pools', spec['paths'])

        md_earn = ai_geo.build_markdown_mirror('earn')
        self.assertIn('10 free read-only tools', md_earn)
        self.assertIsNotNone(ai_geo.build_markdown_mirror('pay'))
        self.assertIsNotNone(ai_geo.build_markdown_mirror('mweb'))
        llms_full = ai_geo.build_llms_full_txt()
        self.assertIn('litecoin_payfi_checkout', llms_full)
        self.assertIn('litecoin_wallet_audit', llms_full)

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

    def test_hogex_consensus_conservation_decoder(self):
        fake_txs = [
            {
                'txid': 'hogex_test_tx_1',
                'vin': [
                    {'prevout': {'value': 49014186160000}},
                    {'prevout': {'value': 87260000}},  # +0.8726 LTC peg-in
                ],
                'vout': [
                    {'scriptpubkey_asm': 'OP_PUSHNUM_8 OP_PUSHBYTES_32 deadbeef', 'scriptpubkey_address': 'ltc1ghog', 'value': 49010729670000},
                    {'scriptpubkey_asm': 'OP_0 OP_PUSHBYTES_20 cafe', 'value': 3543720000},  # -35.4372 LTC peg-out
                ],
            }
        ]
        with mock.patch.object(live_feeds, '_http_json', return_value=fake_txs):
            hb = live_feeds._fetch_single_block_hogex({'height': 3238253, 'id': 'blk1', 'tx_count': 10, 'timestamp': 1798500000})
        self.assertIsNotNone(hb)
        self.assertTrue(hb['consensus_balanced'])
        self.assertAlmostEqual(hb['mweb_supply_ltc'], 490107.2967, places=3)
        self.assertAlmostEqual(hb['peg_in_ltc'], 0.8726, places=4)
        self.assertAlmostEqual(hb['peg_out_ltc'], 35.4372, places=4)

    def test_cycle_signals_and_live_payfi_quote(self):
        from litesight.live_hub import LiveHub

        cyc = live_feeds.fetch_cycle_signals(ltc_usd_override=40.0, days_remaining=211, wait_first_sec=0.0)
        self.assertIn('ltc_btc', cyc)
        self.assertGreater(cyc['ltc_btc']['ltc_per_1_btc'], 100)
        self.assertEqual(len(cyc['halving_cycles']['history']), 4)

        hub = LiveHub()
        with mock.patch.object(hub, 'fetch_price', return_value={'usd': 40.0, 'live': True, 'source': 'Test'}):
            quote = hub.live_payfi_quote(
                merchant='ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq',
                amount_usd=100,
                source_mode='LTC_MWEB',
                settle_asset='USDC_BASE',
                memo='Order2027',
            )
        self.assertTrue(quote['non_custodial'])
        self.assertAlmostEqual(quote['invoice']['amount_ltc'], 2.5, places=4)
        self.assertIn('litecoin:ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq', quote['invoice']['bip21_uri'])
        self.assertGreaterEqual(len(quote['routing']['rails']), 3)
        self.assertEqual(quote['routing']['best_rail']['receive_symbol'], 'USDC')

    def test_ux_no_fake_sandboxes_and_verified_litvm_urls(self):
        from litesight import live_hub
        for app in live_hub.LITVM_ECOSYSTEM_APPS:
            self.assertNotEqual(app['url'], 'https://litvm.com', app['id'])
            self.assertTrue(app['url'].startswith('https://'), app['id'])
        app_js = (Path(__file__).resolve().parents[1] / 'web' / 'app.js').read_text('utf-8')
        for removed in ('InSwap 二层合约交互沙盘', 'LitepolisWalletUI', 'LitepolisCrypto', 'direct-wallet-inscribe', 'exec-inswap', '2027 LitVM 开源 ERC-4626 金库收益沙盘'):
            self.assertNotIn(removed, app_js)

    def test_v14_2_bilingual_zh_canonicals_guides_mcp_hub_datasets_and_gzip_etag(self):
        import gzip
        import tempfile
        import threading
        import urllib.error
        import urllib.request
        from litesight import api, indexer

        with tempfile.TemporaryDirectory() as td:
            idx = indexer.LitesightIndex(Path(td) / 'test.sqlite3', network='main')
            srv = api.LitesightServer(('127.0.0.1', 0), api.make_handler(idx, threading.Lock()))
            port = srv.server_address[1]
            th = threading.Thread(target=srv.serve_forever, daemon=True)
            th.start()
            base = f'http://127.0.0.1:{port}'
            try:
                # 1. /zh/litvm self-referencing canonical & Chinese lang
                with urllib.request.urlopen(f'{base}/zh/litvm', timeout=10) as r:
                    zh_html = r.read().decode('utf-8')
                    self.assertEqual(r.status, 200)
                    self.assertIn('<html lang="zh-CN">', zh_html)
                    self.assertIn('<link rel="canonical" href="https://litepolis.com/zh/litvm">', zh_html)

                # 2. /check/888.ltc share URL custom OG title + noindex, follow crawl-budget guard
                with urllib.request.urlopen(f'{base}/check/888.ltc', timeout=10) as r:
                    chk_html = r.read().decode('utf-8')
                    self.assertEqual(r.status, 200)
                    self.assertIn('888.ltc', chk_html)
                    self.assertIn('<meta name="robots" content="noindex, follow">', chk_html)

                # 3. Bilingual guides + .md mirror + gzip + ETag 304
                req_gz = urllib.request.Request(
                    f'{base}/guides/litecoin-halving-2027',
                    headers={'Accept-Encoding': 'gzip'},
                )
                with urllib.request.urlopen(req_gz, timeout=10) as r:
                    self.assertEqual(r.status, 200)
                    self.assertEqual(r.headers.get('Content-Encoding'), 'gzip')
                    etag = r.headers.get('ETag')
                    self.assertTrue(etag)
                    gd_html = gzip.decompress(r.read()).decode('utf-8')
                    self.assertIn('TechArticle', gd_html)
                    self.assertIn('<link rel="canonical" href="https://litepolis.com/guides/litecoin-halving-2027">', gd_html)

                req_304 = urllib.request.Request(
                    f'{base}/guides/litecoin-halving-2027',
                    headers={'If-None-Match': etag, 'Accept-Encoding': 'gzip'},
                )
                try:
                    urllib.request.urlopen(req_304, timeout=10)
                    self.fail('Expected HTTP 304')
                except urllib.error.HTTPError as err:
                    self.assertEqual(err.code, 304)

                with urllib.request.urlopen(f'{base}/zh/guides/litecoin-halving-2027', timeout=10) as r:
                    zgd = r.read().decode('utf-8')
                    self.assertIn('<link rel="canonical" href="https://litepolis.com/zh/guides/litecoin-halving-2027">', zgd)

                with urllib.request.urlopen(f'{base}/guides/litecoin-halving-2027.md', timeout=10) as r:
                    self.assertEqual(r.status, 200)
                    self.assertIn('3,360,000', r.read().decode('utf-8'))

                # 4. /mcp-hub, /llms-install.md, /.well-known/ai-catalog.json, /badge/halving.svg
                with urllib.request.urlopen(f'{base}/mcp-hub', timeout=10) as r:
                    mh = r.read().decode('utf-8')
                    self.assertIn('cursor://anysphere.cursor-deeplink/mcp/install', mh)
                with urllib.request.urlopen(f'{base}/llms-install.md', timeout=10) as r:
                    self.assertIn('litecoin_wallet_audit', r.read().decode('utf-8'))
                with urllib.request.urlopen(f'{base}/.well-known/ai-catalog.json', timeout=10) as r:
                    cat = json.loads(r.read().decode('utf-8'))
                    self.assertEqual(cat['mcp_servers'][0]['tools'], 10)
                with urllib.request.urlopen(f'{base}/badge/halving.svg', timeout=10) as r:
                    self.assertIn('<svg', r.read().decode('utf-8'))
            finally:
                srv.shutdown()
                srv.server_close()
                idx.close()


if __name__ == '__main__':
    unittest.main()
