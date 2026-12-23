"""Full-Stack Automated Test Suite for Litesight V1.0."""
import base64
import http.client
import json
from pathlib import Path
import tempfile
import threading
import unittest
import zipfile

from litesight import api, artifacts, config, demo_seed, indexer, macro, psbt, wire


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
        m = macro.halving_metrics(3_254_820, current_block_time=1798024200)
        self.assertEqual(m['target_halving_height'], 3_360_000)
        self.assertEqual(m['blocks_remaining'], 105_180)
        self.assertEqual(m['current_subsidy_ltc'], '6.25')
        self.assertEqual(m['post_halving_subsidy_ltc'], '3.125')
        self.assertLess(m['annual_inflation_post_pct'], m['annual_inflation_now_pct'])

    def test_address_codecs_and_legacy3_normalization(self):
        p2sh_spk = b'\xa9\x14' + b'\x55' * 20 + b'\x87'
        m_addr, kind = config.script_to_address(p2sh_spk, 'main')
        self.assertEqual(kind, 'p2sh')
        self.assertTrue(m_addr.startswith('M'))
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


class IndexerPsbtAndPortalTests(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        self.db_path = Path(d.name) / 'showcase28.sqlite3'
        self.seed_info = demo_seed.seed_showcase_db(self.db_path)

    def test_28block_mweb_whales_artifacts_psbt_and_atomic_reorg(self):
        with indexer.LitesightIndex(self.db_path, network='main') as idx:
            ov = idx.network_overview()
            self.assertEqual(ov['tip']['height'], 28)
            self.assertEqual(ov['mweb_locked_ltc'], '566920')
            self.assertEqual(ov['counts']['ltc20_tokens'], 5)
            self.assertEqual(ov['counts']['sns_domains'], 7)
            self.assertEqual(ov['counts']['number_clubs'], 11)

            # Verify all 3 whale alert classes exist (L1 Whale, MWEB Peg-In, MWEB Peg-Out)
            whale_kinds = {w['kind'] for w in ov['recent_whales']}
            self.assertIn('WHALE_TRANSFER', whale_kinds)
            self.assertIn('MWEB_SHIELD_PEGIN', whale_kinds)
            self.assertIn('MWEB_UNSHIELD_PEGOUT', whale_kinds)

            mw = idx.mweb_analytics(limit=30)
            self.assertEqual(mw['cumulative_peg_in_ltc'], '1500')
            self.assertGreater(int(mw['cumulative_peg_out_ltc']), 4000)

            # First-is-First checker for domains and pure numbers
            chk_taken_dom = idx.check_artifact_availability('888.ltc')
            self.assertFalse(chk_taken_dom['available'])
            self.assertEqual(chk_taken_dom['record']['invalid_duplicates_blocked'], 1)
            self.assertTrue(idx.check_artifact_availability('777.ltc')['available'])

            chk_taken_num = idx.check_artifact_availability('12345')
            self.assertFalse(chk_taken_num['available'])
            self.assertEqual(chk_taken_num['record']['invalid_duplicates_blocked'], 1)
            self.assertTrue(idx.check_artifact_availability('999999')['available'])

            # Universal address portfolio via 888.ltc
            prof = idx.address_profile('888.ltc')
            self.assertEqual(prof['address'], self.seed_info['og_address'])
            lite_bal = next(b for b in prof['artifacts']['ltc20_balances'] if b['ticker'] == 'lite')
            self.assertEqual(lite_bal, {'ticker': 'lite', 'available': '2500', 'transferable': '1500', 'total': '4000'})

            nltc = prof['native_ltc']
            self.assertEqual(nltc['plain_spendable_ltc'], '36.75')
            self.assertEqual(nltc['plain_utxo_count'], 4)
            self.assertEqual(nltc['protected_utxo_count'], 16)
            self.assertEqual(nltc['protected_asset_ltc'], '0.2')
            self.assertEqual(nltc['reclaimable_utxo_count'], 10)
            self.assertEqual(nltc['reclaimable_dust_ltc'], '0.125')

            # Non-Custodial BIP-174 Dust Reclamation PSBT
            rec = psbt.build_dust_reclaim_psbt(idx, '888.ltc', feerate_lit_vb=2)
            self.assertFalse(rec['signing'])
            self.assertFalse(rec['broadcast'])
            self.assertEqual(rec['reclaimed_utxo_count'], 10)
            self.assertEqual(rec['protected_utxos_locked_count'], 16)
            raw_psbt = base64.b64decode(rec['psbt_base64'])
            self.assertTrue(raw_psbt.startswith(b'psbt\xff'))
            protected_ops = {p['outpoint'] for p in rec['protected_excluded']}
            reclaimed_ops = {r['outpoint'] for r in rec['reclaimed_inputs']}
            self.assertTrue(protected_ops.isdisjoint(reclaimed_ops))

            # Non-Custodial Burn-Protected Safe Send PSBT (resolving whale.ltc recipient!)
            snd = psbt.build_safe_send_psbt(idx, '888.ltc', 'whale.ltc', '2.5', feerate_lit_vb=2)
            self.assertEqual(snd['recipient'], self.seed_info['whale_address'])
            self.assertEqual(snd['protected_utxos_untouched'], 16)
            self.assertTrue(base64.b64decode(snd['psbt_base64']).startswith(b'psbt\xff'))

            # Block & Tx Deep Inspector
            b28 = idx.block_detail(28)
            self.assertIsNotNone(b28)
            self.assertEqual(b28['height'], 28)
            self.assertEqual(len(b28['inscriptions']), 7)
            tx0 = idx.tx_detail(b28['transactions'][1]['txid'])
            self.assertIsNotNone(tx0)
            self.assertEqual(tx0['height'], 28)

            # Atomic Undo-Log Reorg Rollback: rewind 28 -> 27, then 27 -> 25
            with idx.write_tx():
                idx.rewind(27)
            self.assertEqual(idx.tip()[0], 27)
            self.assertEqual(idx.resolve_name('888.ltc')['invalid_duplicates_blocked'], 0)
            self.assertEqual(idx.address_profile('888.ltc')['native_ltc']['reclaimable_utxo_count'], 3)
            self.assertEqual(idx.network_overview()['mweb_locked_ltc'], '566550')

            with idx.write_tx():
                idx.rewind(25)
            self.assertEqual(idx.tip()[0], 25)
            self.assertIsNone(idx.resolve_name('888.ltc'))
            self.assertEqual(idx.network_overview()['counts']['ltc20_tokens'], 0)

    def test_http_api_universal_routing_and_csp_security(self):
        idx = indexer.LitesightIndex(self.db_path, network='main')
        self.addCleanup(idx.close)
        lock = threading.Lock()
        srv = api.LitesightServer(('127.0.0.1', 0), api.make_handler(idx, lock))
        port = srv.server_address[1]
        t = threading.Thread(target=srv.serve_forever, daemon=True)
        t.start()
        self.addCleanup(lambda: (srv.shutdown(), srv.server_close(), t.join(timeout=2)))

        def get(path):
            conn = http.client.HTTPConnection('127.0.0.1', port, timeout=10)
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

        endpoints = (
            '/v1/overview',
            '/v1/mweb',
            '/v1/halving',
            '/v1/halving?height=3360000',
            '/v1/ecosystem',
            '/v1/artifacts',
            '/v1/mainnet-archive',
            '/v1/names?domain=888.ltc',
            '/v1/address?q=888.ltc',
            '/v1/address?q=12345',
            '/v1/address?q=%2328',
            '/v1/block?q=28',
            '/v1/check-artifact?q=888.ltc',
            '/v1/psbt/reclaim?address=888.ltc&feerate=2',
            '/v1/psbt/safe-send?from=888.ltc&to=whale.ltc&amount_ltc=1.5&feerate=2',
        )
        for ep in endpoints:
            st, _, body = get(ep)
            self.assertEqual(st, 200, ep)
            data = json.loads(body)
            self.assertIsInstance(data, dict)

        # Verify pure-number reverse lookup returns resolved_number
        _, _, num_body = get('/v1/address?q=12345')
        num_data = json.loads(num_body)
        self.assertEqual(num_data['result_kind'], 'ADDRESS')
        self.assertEqual(num_data['resolved_number']['number'], '12345')

        # Verify #28 returns BLOCK result
        _, _, blk_body = get('/v1/address?q=%2328')
        self.assertEqual(json.loads(blk_body)['result_kind'], 'BLOCK')

        # POST strictly rejected (read-only guarantee)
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
