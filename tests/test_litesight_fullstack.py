"""Full-Stack Automated Test Suite for Litesight V2.0 Full-Suite Flagship."""
import base64
from decimal import Decimal
import http.client
import json
from pathlib import Path
import tempfile
import threading
import unittest
import zipfile

from litesight import api, artifacts, config, demo_seed, earn, growth, indexer, ltc20_hub, macro, market_engine, payfi, perps, psbt, shield, wire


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

    def test_halving_2027_consensus_math_and_rwa_directory(self):
        self.assertEqual(macro.block_subsidy_lits(2_520_000), 625_000_000)
        self.assertEqual(macro.block_subsidy_lits(3_360_000), 312_500_000)
        m = macro.halving_metrics(3_254_820, current_block_time=1798024200)
        self.assertEqual(m['target_halving_height'], 3_360_000)
        self.assertEqual(m['blocks_remaining'], 105_180)
        eco_ids = {i['id'] for i in macro.ecosystem_intelligence()['institutional']}
        self.assertIn('canton-cltc', eco_ids)
        self.assertIn('toto-cutt', eco_ids)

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
        self.assertEqual(config.canonical_address(legacy3, 'main'), m_addr)


class EarnPerpsAndSolidityTests(unittest.TestCase):
    def test_yltc_vault_simulation_and_erc4626_calldata(self):
        sim = earn.simulate_yield(vault_id='yltc-halving-alpha', amount_ltc_str='36.75', days=180)
        self.assertFalse(sim['signing'])
        self.assertGreater(Decimal(sim['projection']['earned_ltc']), Decimal('1.7'))
        cd = sim['evm_tx_preview']['calldata']
        self.assertTrue(cd.startswith('0x6e553f65'))
        self.assertEqual(len(cd), 2 + 8 + 64 + 64)

    def test_silver_copper_perp_simulation_and_contracts_bundle(self):
        long_sim = perps.simulate_position(symbol='CUTT-USD', side='LONG', collateral_ltc_str='10', leverage_x=5)
        self.assertFalse(long_sim['signing'])
        self.assertLess(Decimal(long_sim['order']['liquidation_price_usd']), Decimal(long_sim['order']['entry_price_usd']))
        self.assertGreater(Decimal(long_sim['scenarios']['price_up_10pct_pnl_zkltc']), Decimal('0'))

        short_sim = perps.simulate_position(symbol='XAG-USD', side='SHORT', collateral_ltc_str='10', leverage_x=4)
        self.assertGreater(Decimal(short_sim['order']['liquidation_price_usd']), Decimal(short_sim['order']['entry_price_usd']))
        self.assertGreater(Decimal(short_sim['scenarios']['price_down_10pct_pnl_zkltc']), Decimal('0'))

        bundle = earn.read_contracts_bundle()
        names = [c['name'] for c in bundle['contracts']]
        self.assertEqual(names, ['YLTCVault.sol', 'SilverCopperPerpEngine.sol'])
        self.assertIn('contract YLTCVault', bundle['contracts'][0]['source'])
        self.assertIn('contract SilverCopperPerpEngine', bundle['contracts'][1]['source'])


class IndexerShieldPayfiAndPortalTests(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        self.db_path = Path(d.name) / 'showcase_v2.sqlite3'
        self.seed_info = demo_seed.seed_showcase_db(self.db_path)

    def test_bundle_scanner_mweb_risk_shield_and_payfi_router(self):
        with indexer.LitesightIndex(self.db_path, network='main') as idx:
            # 1. Multi-Address Wallet Bundle Scanner
            bun = shield.scan_wallet_bundle(idx, '888.ltc, whale.ltc, halving.lite')
            self.assertEqual(bun['address_count'], 3)
            self.assertEqual(bun['summary']['domains_total'], 7)
            self.assertEqual(bun['summary']['numbers_total'], 11)
            self.assertGreaterEqual(bun['summary']['reclaimable_utxo_count'], 10)

            # 2. Exchange/Bridge MWEB Anomaly Risk Auditor (Block 23 has 2,400 LTC Peg-Out -> ELEVATED_WATCH)
            aud = shield.audit_mweb_risk(idx, spike_warn_ltc=2000, spike_crit_ltc=10000)
            self.assertEqual(aud['risk_level'], 'ELEVATED_WATCH')
            self.assertEqual(aud['recommended_cex_confirmations'], 12)
            self.assertEqual(aud['integrity_rate_pct'], 100.0)
            self.assertGreaterEqual(len(aud['alerts']), 1)

            # Lower critical threshold to 2,000 LTC -> triggers CIRCUIT_BREAKER_ALERT (24 confs)
            crit = shield.audit_mweb_risk(idx, spike_warn_ltc=1000, spike_crit_ltc=2000)
            self.assertEqual(crit['risk_level'], 'CIRCUIT_BREAKER_ALERT')
            self.assertEqual(crit['recommended_cex_confirmations'], 24)

            # 3. PayFi Domain Checkout VIP Discount & MWEB -> Clean USDC Quote
            vip = payfi.build_domain_checkout_profile(idx, '888.ltc')
            self.assertEqual(vip['vip_tier'], 'DIAMOND_OG_DOMAIN')
            self.assertEqual(vip['router_fee_bps'], 10)
            self.assertEqual(vip['fee_discount_pct'], 67)

            qt = payfi.quote_payfi_settlement(idx, merchant='888.ltc', amount_ltc_str='20', source_mode='LTC_MWEB', settle_asset='USDC_BASE')
            self.assertFalse(qt['custody'])
            self.assertEqual(qt['best_route']['receive_symbol'], 'USDC')
            self.assertGreater(Decimal(qt['best_route']['estimated_receive']), Decimal('840'))
            self.assertEqual(qt['x402_payment_intent']['pay_to_handle'], '888.ltc')

            # 4. Non-Custodial BIP-174 PSBT Reclaim & Reorg Rollback
            rec = psbt.build_dust_reclaim_psbt(idx, '888.ltc', feerate_lit_vb=2)
            self.assertEqual(rec['reclaimed_utxo_count'], 10)
            self.assertEqual(rec['protected_utxos_locked_count'], 16)
            self.assertTrue(base64.b64decode(rec['psbt_base64']).startswith(b'psbt\xff'))

            with idx.write_tx():
                idx.rewind(27)
            self.assertEqual(idx.tip()[0], 27)
            self.assertEqual(idx.network_overview()['mweb_locked_ltc'], '566550')

    def test_v2_http_api_all_endpoints_and_csp_security(self):
        idx = indexer.LitesightIndex(self.db_path, network='main')
        self.addCleanup(idx.close)
        prev_engine = api.MARKET_ENGINE['engine']
        api.MARKET_ENGINE['engine'] = market_engine.MarketEngine(Path(str(self.db_path) + '.state.sqlite3'), gateway=api.PERMAWEB['gateway'])
        self.addCleanup(lambda: api.MARKET_ENGINE.__setitem__('engine', prev_engine))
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
        self.assertIn(b'LITEPOLIS', html)
        self.assertIn('Content-Security-Policy', hdrs)
        self.assertEqual(hdrs.get('X-Frame-Options'), 'DENY')
        self.assertNotIn('frame-ancestors *', hdrs.get('Content-Security-Policy', ''))

        for spa_or_doc in ('/halving', '/litvm', '/earn', '/mining', '/shield', '/uniscan', '/ordinals', '/about', '/faq', '/docs', '/terms', '/contact', '/privacy'):
            st_p, _, body_p = get(spa_or_doc)
            self.assertEqual(st_p, 200, spa_or_doc)
            self.assertIn(b'LITEPOLIS', body_p)

        # V13.0 Dynamic SSR SEO & Canonical Differentiation
        _, _, mining_en = get('/mining?lang=en')
        self.assertIn(b'Scrypt 7-Coin Merged-Mining Calculator', mining_en)
        self.assertIn(b'rel="canonical" href="https://litepolis.com/mining"', mining_en)
        _, _, shield_zh = get('/shield?lang=zh')
        self.assertIn('防误烧体检'.encode('utf-8'), shield_zh)
        self.assertIn(b'rel="canonical" href="https://litepolis.com/zh/shield"', shield_zh)

        # V13.0 Streamer / Website Live Halving Widget framing headers
        st_w, hdrs_w, body_w = get('/widget?lang=en&ref=testkol')
        self.assertEqual(st_w, 200)
        self.assertNotIn('X-Frame-Options', hdrs_w)
        self.assertIn('frame-ancestors *', hdrs_w.get('Content-Security-Policy', ''))
        self.assertIn(b'/widget.js', body_w)

        # IndexNow key & AI crawler llms.txt discovery files
        st_llms, _, body_llms = get('/llms.txt')
        self.assertEqual(st_llms, 200)
        self.assertIn(b'LITEPOLIS', body_llms)
        st_idx, _, body_idx = get('/c7e9a4b21f8d4e6093a5c2d8f1b7e409.txt')
        self.assertEqual(st_idx, 200)
        self.assertEqual(body_idx.strip(), b'c7e9a4b21f8d4e6093a5c2d8f1b7e409')

        # V13.0 Server-Side Deduplicated KOL Referral Attribution & Leaderboard
        def post_json(path, obj, xff='203.0.113.10'):
            raw = json.dumps(obj).encode('utf-8')
            conn = http.client.HTTPConnection('127.0.0.1', port, timeout=10)
            try:
                conn.request('POST', path, body=raw, headers={'Content-Type': 'application/json', 'Content-Length': str(len(raw)), 'X-Forwarded-For': xff})
                r = conn.getresponse()
                return r.status, json.loads(r.read())
            finally:
                conn.close()

        st_r1, p_r1 = post_json('/v1/action/track-ref', {'ref': 'ChikunKOL.ltc', 'event': 'visit'}, xff='198.51.100.7')
        self.assertEqual(st_r1, 200)
        self.assertTrue(p_r1['counted'])
        st_r2, p_r2 = post_json('/v1/action/track-ref', {'ref': 'chikunkol.ltc', 'event': 'visit'}, xff='198.51.100.7')
        self.assertEqual(st_r2, 200)
        self.assertFalse(p_r2['counted'])  # Same IP within same hour deduplicated!
        st_r3, p_r3 = post_json('/v1/action/track-ref', {'ref': 'chikunkol.ltc', 'event': 'scan'}, xff='198.51.100.7')
        self.assertEqual(st_r3, 200)
        self.assertTrue(p_r3['counted'])
        self.assertEqual(p_r3['stats']['unique_visitors'], 1)
        self.assertEqual(p_r3['stats']['wallet_scans'], 1)
        self.assertEqual(p_r3['stats']['points'], 45)

        st_ks, _, body_ks = get('/v1/live/kol-stats?ref=chikunkol.ltc')
        self.assertEqual(st_ks, 200)
        ks_json = json.loads(body_ks)
        self.assertEqual(ks_json['profile']['points'], 45)
        self.assertGreaterEqual(len(ks_json['leaderboard']), 1)

        endpoints = (
            '/v1/overview',
            '/v1/mweb',
            '/v1/shield/audit',
            '/v1/halving',
            '/v1/ecosystem',
            '/v1/artifacts',
            '/v1/mainnet-archive',
            '/v1/bundle?q=888.ltc,whale.ltc,halving.lite',
            '/v1/payfi/profile?handle=888.ltc',
            '/v1/payfi/quote?merchant=888.ltc&amount_ltc=20&source_mode=LTC_MWEB&settle_asset=USDC_BASE',
            '/v1/earn/vaults',
            '/v1/earn/simulate?vault_id=yltc-halving-alpha&amount_ltc=36.75&days=180',
            '/v1/perps/markets',
            '/v1/perps/simulate?symbol=CUTT-USD&side=LONG&collateral_ltc=10&leverage=5',
            '/v1/contracts',
            '/v1/growth/hub',
            '/v1/growth/recovery-card?q=888.ltc',
            '/v1/growth/referral-sim?handle=888.ltc&volume_usd=500000',
            '/v1/address?q=888.ltc',
            '/v1/address?q=$LITE',
            '/v1/psbt/reclaim?address=888.ltc&feerate=2',
            '/v1/ltc20/token?tick=lite',
            '/v1/ltc20/board',
            '/v1/ltc20/board?filter=in_progress',
            '/v1/ltc20/board?filter=completed',
            '/v1/ltc20/orderbook?tick=lite',
            '/v1/ltc20/sweep-psbt?tick=lite&count=4&buyer=whale.ltc&feerate=2',
            '/v1/ltc20/market',
            '/v1/ltc20/preflight?action=MINT_LTC20&target=lite&amount=2000',
            '/v1/ltc20/l2-pools',
            '/v1/ltc20/l2-swap?ticker=lite&side=BUY&amount=2.5&trader=888.ltc',
            '/v1/ltc20/vip?q=888.ltc',
        )
        for ep in endpoints:
            st, _, body = get(ep)
            self.assertEqual(st, 200, ep)
            self.assertIsInstance(json.loads(body), dict)

    def test_real_litecoin_mainnet_excerpts_if_present(self):
        import os
        zp = os.environ.get('LITESIGHT_HISTORICAL_ZIP', '').strip()
        sample_zip = Path(zp) if zp else None
        if sample_zip is None or not sample_zip.is_file():
            self.skipTest('historical mainnet zip not staged locally')
        with zipfile.ZipFile(sample_zip) as zf:
            for key in ('lite', 'coin', 'main'):
                raw = zf.read(f'litecoin/{key}.raw')
                meta = json.loads(zf.read(f'litecoin/{key}.json'))
                fields, txs = wire.decode_block(raw, height=meta['height'], parent=meta['prev'], allow_omitted_mweb=True, verify_pow=True)
                self.assertEqual(fields['hash'], meta['block_id'])
                self.assertEqual(len(txs), meta['tx_count'])
                self.assertGreaterEqual(len(artifacts.scan_block_artifacts(txs)), 1)

    def test_ltc20_leader_hub_ledger_antifraud_market_preflight_and_l2_pools(self):
        with indexer.LitesightIndex(self.db_path, network='main') as idx:
            # 1. Open-Consensus $LITE Ledger & 3-Ruleset Reconciliation
            lite = ltc20_hub.token_ledger_detail(idx, '$LITE')
            self.assertIsNotNone(lite)
            self.assertEqual(lite['maximum'], '84000000')
            self.assertEqual(lite['minted'], '40000')
            self.assertTrue(lite['consensus_audit']['all_three_rulesets_match'])
            self.assertEqual(lite['active_transfer_cards_count'], 8)
            holder_doms = {h['domain'] for h in lite['holders'] if h['domain']}
            self.assertIn('888.ltc', holder_doms)

            # Explorer Board (In-Progress vs 100% Completed) & Orderbook Tiers + Multi-Card Batch Sweep PSBT
            brd_done = ltc20_hub.ltc20_explorer_board(idx, filter_mode='completed')
            done_ticks = [x['ticker'] for x in brd_done['tokens']]
            self.assertIn('lite', done_ticks)
            self.assertIn('ords', done_ticks)
            brd_prog = ltc20_hub.ltc20_explorer_board(idx, filter_mode='in_progress')
            self.assertIn('mweb', [x['ticker'] for x in brd_prog['tokens']])
            minted_out_guard = ltc20_hub.preflight_inscription_guard(idx, action='MINT_LTC20', target='ords', amount='1000')
            self.assertFalse(minted_out_guard['safe_to_inscribe'])
            self.assertEqual(minted_out_guard['status'], 'BLOCKED_MINTED_OUT')

            ob = ltc20_hub.token_market_orderbook(idx, 'lite')
            self.assertEqual(len(ob['cards']), 8)
            self.assertLessEqual(ob['cards'][0]['unit_lits'], ob['cards'][-1]['unit_lits'])
            self.assertGreaterEqual(len(ob['price_tiers']), 3)

            sweep = ltc20_hub.build_batch_sweep_buy_psbt(idx, ticker='lite', sweep_count=4, buyer_query='whale.ltc', feerate_lit_vb=2)
            self.assertEqual(sweep['swept_cards_count'], 4)
            self.assertFalse(sweep['custody'])
            self.assertTrue(base64.b64decode(sweep['psbt_base64']).startswith(b'psbt\xff'))

            rocket = ltc20_hub.token_ledger_detail(idx, '🚀')
            self.assertIsNotNone(rocket)
            self.assertFalse(rocket['consensus_audit']['all_three_rulesets_match'])
            self.assertEqual(rocket['consensus_audit']['profiles']['ord_metaprotocols'], 'MATCHED')

            # 2. Pre-Flight Anti-Waste Inscription Guard
            ok_mint = ltc20_hub.preflight_inscription_guard(idx, action='MINT_LTC20', target='lite', amount='2000')
            self.assertTrue(ok_mint['safe_to_inscribe'])
            over_lim = ltc20_hub.preflight_inscription_guard(idx, action='MINT_LTC20', target='lite', amount='9000')
            self.assertFalse(over_lim['safe_to_inscribe'])
            self.assertEqual(over_lim['status'], 'BLOCKED_EXCEEDS_MINT_LIMIT')

            dup_dep = ltc20_hub.preflight_inscription_guard(idx, action='DEPLOY_LTC20', target='lite')
            self.assertFalse(dup_dep['safe_to_inscribe'])
            self.assertEqual(dup_dep['status'], 'BLOCKED_ALREADY_DEPLOYED')
            new_dep = ltc20_hub.preflight_inscription_guard(idx, action='DEPLOY_LTC20', target='gold', max_supply='21000000', mint_limit='1000')
            self.assertTrue(new_dep['safe_to_inscribe'])

            over_tr = ltc20_hub.preflight_inscription_guard(idx, action='TRANSFER_LTC20', target='lite', amount='99999', sender='888.ltc')
            self.assertFalse(over_tr['safe_to_inscribe'])
            ok_tr = ltc20_hub.preflight_inscription_guard(idx, action='TRANSFER_LTC20', target='lite', amount='1000', sender='888.ltc')
            self.assertTrue(ok_tr['safe_to_inscribe'])

            taken_dom = ltc20_hub.preflight_inscription_guard(idx, action='REGISTER_DOMAIN', target='888.ltc')
            self.assertFalse(taken_dom['safe_to_inscribe'])
            free_dom = ltc20_hub.preflight_inscription_guard(idx, action='REGISTER_DOMAIN', target='dragon.ltc')
            self.assertTrue(free_dom['safe_to_inscribe'])

            # 3. Anti-Fraud Marketplace Scam Blocking & BIP-174 Atomic Swap PSBT
            mkt = ltc20_hub.live_marketplace_catalog(idx)
            self.assertFalse(mkt['custody'])
            self.assertGreaterEqual(mkt['listings_count'], 6)
            self.assertEqual(len(mkt['anti_fraud_test_samples']), 2)
            for scam_sample in mkt['anti_fraud_test_samples']:
                ver = ltc20_hub.verify_utxo_for_listing(idx, scam_sample['outpoint'])
                self.assertFalse(ver['eligible'])
                self.assertTrue(ver['verdict'].startswith('BLOCKED_'))

            lite_listing = next(x for x in mkt['listings'] if x['category'] == 'LTC20')
            swap_psbt = ltc20_hub.build_atomic_swap_buy_psbt(
                idx,
                outpoint=lite_listing['outpoint'],
                ask_ltc_str=lite_listing['ask_ltc'],
                buyer_query='whale.ltc',
                feerate_lit_vb=2,
            )
            self.assertFalse(swap_psbt['custody'])
            self.assertEqual(swap_psbt['fee_discount_pct'], 50)
            self.assertGreaterEqual(swap_psbt['buyer_protected_assets_locked'], 2)
            self.assertTrue(base64.b64decode(swap_psbt['psbt_base64']).startswith(b'psbt\xff'))

            # 4. LitVM L2 Instant Liquidity Pools & VIP Privileges
            pools = ltc20_hub.list_l2_pools()
            self.assertIn('contract LTC20LitVMPool', pools['contract']['source'])
            buy_q = ltc20_hub.quote_l2_instant_swap(idx, ticker='lite', side='BUY', amount_str='2.5', trader_query='888.ltc')
            self.assertEqual(buy_q['fee_discount_pct'], 50)
            self.assertTrue(buy_q['evm_tx_preview']['calldata'].startswith('0x4b8a3529'))
            sell_q = ltc20_hub.quote_l2_instant_swap(idx, ticker='lite', side='SELL', amount_str='10000', trader_query='888.ltc')
            self.assertTrue(sell_q['evm_tx_preview']['calldata'].startswith('0x7c12d9b4'))

            vip = ltc20_hub.evaluate_vip_privileges(idx, '888.ltc')
            self.assertEqual(vip['tier'], 'DIAMOND_LITE_OG')
            self.assertEqual(vip['marketplace_discount_pct'], 60)
            self.assertEqual(vip['launchpad_whitelist_weight'], '3.5x')


if __name__ == '__main__':
    unittest.main()
