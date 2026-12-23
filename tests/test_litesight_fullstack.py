"""Full-Stack Automated Test Suite for Litesight V1.0."""
import http.client
import json
from pathlib import Path
import tempfile
import threading
import unittest
import zipfile

from litesight import api, artifacts, config, demo_seed, indexer, macro, wire


class MacroAndWireTests(unittest.TestCase):
    def test_blake3_official_vectors(self):
        self.assertEqual(
            wire.blake3_256(b'').hex(),
            'af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262',
        )
        self.assertEqual(
            wire.blake3_256(b'abc').hex(),
            '6437b3ac38465133ffb63b75273a8db548c558465d79db03fd359c6cd5bd9d85',
        )

    def test_halving_2027_consensus_math(self):
        self.assertEqual(macro.block_subsidy_lits(0), 50 * config.LITS_PER_LTC)
        self.assertEqual(macro.block_subsidy_lits(840_000), 25 * config.LITS_PER_LTC)
        self.assertEqual(macro.block_subsidy_lits(2_520_000), 625_000_000)   # 6.25 LTC
        self.assertEqual(macro.block_subsidy_lits(3_360_000), 312_500_000)   # 3.125 LTC (2027 Halving #4)
        m = macro.halving_metrics(3_260_000, current_block_time=1798000000)
        self.assertEqual(m['target_halving_height'], 3_360_000)
        self.assertEqual(m['blocks_remaining'], 100_000)
        self.assertEqual(m['current_subsidy_ltc'], '6.25')
        self.assertEqual(m['post_halving_subsidy_ltc'], '3.125')
        self.assertLess(m['annual_inflation_post_pct'], m['annual_inflation_now_pct'])

    def test_address_codecs_and_legacy3_normalization(self):
        p2sh_spk = b'\xa9\x14' + b'\x55' * 20 + b'\x87'
        m_addr, kind = config.script_to_address(p2sh_spk, 'main')
        self.assertEqual(kind, 'p2sh')
        self.assertTrue(m_addr.startswith('M'))
        # Build legacy '3...' address with prefix byte 5 for the exact same script
        payload = bytes([5]) + b'\x55' * 20
        val = int.from_bytes(payload + config.sha256d(payload)[:4], 'big')
        legacy3 = ''
        while val:
            val, d = divmod(val, 58)
            legacy3 = config.B58[d] + legacy3
        self.assertTrue(legacy3.startswith('3'))
        self.assertEqual(config.canonical_address(legacy3, 'main'), m_addr)


class ArtifactsClassificationTests(unittest.TestCase):
    def test_sns_domains_and_pure_numbers(self):
        c1 = artifacts.classify_artifact({'content_type': 'text/plain', 'body': b'{"p":"sns","op":"reg","name":"888.LTC"}'})
        self.assertEqual(c1['kind'], 'SNS_NAME')
        self.assertEqual(c1['domain'], '888.ltc')
        self.assertTrue(c1['is_premium'])

        c2 = artifacts.classify_artifact({'content_type': 'text/plain', 'body': b'vault.lite'})
        self.assertEqual(c2['kind'], 'SNS_NAME')
        self.assertEqual(c2['domain'], 'vault.lite')

        n_seq = artifacts.classify_artifact({'content_type': 'text/plain', 'body': b'12345'})
        self.assertEqual(n_seq['kind'], 'PURE_NUMBER')
        self.assertEqual(n_seq['pattern'], 'sequential')
        self.assertTrue(n_seq['is_premium'])

        n_rand = artifacts.classify_artifact({'content_type': 'text/plain', 'body': b'482917'})
        self.assertEqual(n_rand['kind'], 'PURE_NUMBER')
        self.assertEqual(n_rand['pattern'], 'standard')
        self.assertFalse(n_rand['is_premium'])


class IndexerReorgAndPortalTests(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        self.db_path = Path(d.name) / 'showcase.sqlite3'
        self.seed_info = demo_seed.seed_showcase_db(self.db_path)

    def test_showcase_mweb_sns_numbers_dust_reclaimer_and_reorg(self):
        with indexer.LitesightIndex(self.db_path, network='main') as idx:
            ov = idx.network_overview()
            self.assertEqual(ov['tip']['height'], 4)
            self.assertEqual(ov['mweb_locked_ltc'], '564100')
            self.assertGreaterEqual(ov['counts']['whale_alerts'], 2)

            # Resolve First-is-First 888.ltc (1 canonical + 1 blocked duplicate!)
            dom_info = idx.resolve_name('888.ltc')
            self.assertIsNotNone(dom_info)
            self.assertEqual(dom_info['owner'], self.seed_info['og_address'])
            self.assertEqual(dom_info['invalid_duplicates_blocked'], 1)

            # Query Universal Address Profile directly via '888.ltc' domain!
            prof = idx.address_profile('888.ltc')
            self.assertEqual(prof['address'], self.seed_info['og_address'])
            # LTC-20: minted 4000 LITE, reserved 1500 transfer -> 2500 avail / 1500 transferable
            self.assertEqual(
                prof['artifacts']['ltc20_balances'],
                [{'ticker': 'lite', 'available': '2500', 'transferable': '1500', 'total': '4000'}],
            )
            # Canonical domains: 888.ltc and vault.lite
            self.assertEqual([x['domain'] for x in prof['artifacts']['canonical_domains']], ['888.ltc', 'vault.lite'])
            # Canonical numbers: 888, 12345, 482917
            self.assertEqual([x['number'] for x in prof['artifacts']['canonical_numbers']], ['888', '12345', '482917'])

            # Check UTXO safety classification:
            # - Protected: deploy:lite, transfer:lite, 888.ltc, vault.lite, 12345, 888 (6 UTXOs * 0.0045 LTC = 0.027 LTC)
            # - Reclaimable Dust: mint:lite receipt (already credited!), duplicate 888.ltc, random 6D 482917, duplicate 12345 (4 UTXOs * 0.0045 LTC = 0.018 LTC)
            nltc = prof['native_ltc']
            self.assertEqual(nltc['protected_utxo_count'], 6)
            self.assertEqual(nltc['reclaimable_utxo_count'], 4)
            self.assertEqual(nltc['reclaimable_dust_ltc'], '0.018')
            self.assertGreater(nltc['plain_utxo_count'], 0)

            # Test atomic Undo-Log Reorg back to height 3 -> all Block 4 reveals & MWEB jump vanish cleanly!
            with idx.write_tx():
                idx.rewind(3)
            self.assertEqual(idx.tip()[0], 3)
            self.assertIsNone(idx.resolve_name('888.ltc'))
            self.assertEqual(idx.network_overview()['mweb_locked_ltc'], '560300')

    def test_http_api_and_bilingual_terminal_ui(self):
        idx = indexer.LitesightIndex(self.db_path, network='main')
        self.addCleanup(idx.close)
        lock = threading.Lock()
        srv = api.LitesightServer(('127.0.0.1', 0), api.make_handler(idx, lock))
        port = srv.server_address[1]
        t = threading.Thread(target=srv.serve_forever, daemon=True)
        t.start()
        self.addCleanup(lambda: (srv.shutdown(), srv.server_close(), t.join(timeout=2)))

        def get(path):
            conn = http.client.HTTPConnection('127.0.0.1', port, timeout=5)
            try:
                conn.request('GET', path)
                r = conn.getresponse()
                return r.status, dict(r.getheaders()), r.read()
            finally:
                conn.close()

        st, hdrs, html = get('/')
        self.assertEqual(st, 200)
        self.assertIn(b'LITESIGHT', html)
        self.assertIn('Content-Security-Policy', hdrs)

        for ep in ('/v1/overview', '/v1/mweb', '/v1/halving', '/v1/ecosystem', '/v1/artifacts', '/v1/names?domain=888.ltc', '/v1/address?q=888.ltc'):
            st, _, body = get(ep)
            self.assertEqual(st, 200, ep)
            data = json.loads(body)
            self.assertTrue(isinstance(data, dict))

        # POST strictly blocked
        conn = http.client.HTTPConnection('127.0.0.1', port, timeout=5)
        try:
            conn.request('POST', '/v1/overview')
            self.assertEqual(conn.getresponse().status, 405)
        finally:
            conn.close()

    def test_real_litecoin_mainnet_excerpts_if_present(self):
        sample_zip = Path('/Users/xuefeixiaobao/.gemini/antigravity/scratch/flutter20-handoff/LTC20-Jimmy/evidence/mainnet-20261215.zip')
        if not sample_zip.is_file():
            self.skipTest('historical mainnet zip not staged locally')
        with zipfile.ZipFile(sample_zip) as zf:
            for key in ('lite', 'coin', 'main'):
                raw = zf.read(f'litecoin/{key}.raw')
                meta = json.loads(zf.read(f'litecoin/{key}.json'))
                with self.assertRaises(wire.IncompleteMWEBError):
                    wire.decode_block(raw, height=meta['height'], parent=meta['prev'], allow_omitted_mweb=False)
                fields, txs = wire.decode_block(raw, height=meta['height'], parent=meta['prev'], allow_omitted_mweb=True, verify_pow=True)
                self.assertEqual(fields['hash'], meta['block_id'])
                self.assertEqual(len(txs), meta['tx_count'])
                self.assertGreater(fields['mweb_supply_lits'], 0)
                arts = artifacts.scan_block_artifacts(txs)
                self.assertGreaterEqual(len(arts), 1)


if __name__ == '__main__':
    unittest.main()
