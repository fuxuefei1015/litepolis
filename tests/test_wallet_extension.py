"""Automated verification for Litepolis V10.0 Ultimate Wallet, Two-Sided 0x83 Atomic Swap, Direct Taproot Inscriber & PWA."""
import io
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
import zipfile

from litesight import api, config, market_engine, permavault, psbt

ROOT_DIR = Path(__file__).resolve().parent.parent
EXT_DIR = ROOT_DIR / 'wallet-extension'
WEB_DIR = ROOT_DIR / 'web'


class WalletExtensionAndCryptoTests(unittest.TestCase):
    def test_manifest_v3_pwa_assets_and_zip_packaging(self):
        manifest = json.loads((EXT_DIR / 'manifest.json').read_text(encoding='utf-8'))
        self.assertEqual(manifest['manifest_version'], 3)
        self.assertEqual(manifest['action']['default_popup'], 'popup.html')
        self.assertEqual(manifest['background']['service_worker'], 'background.js')

        pwa = json.loads((WEB_DIR / 'manifest.webmanifest').read_text(encoding='utf-8'))
        self.assertEqual(pwa['display'], 'standalone')
        self.assertTrue((WEB_DIR / 'sw.js').is_file())
        self.assertTrue((WEB_DIR / 'icon-192.png').read_bytes().startswith(b'\x89PNG\r\n\x1a\n'))
        self.assertTrue((WEB_DIR / 'icon-512.png').read_bytes().startswith(b'\x89PNG\r\n\x1a\n'))

        status, payload = api.route_live('/v1/live/wallet-extension.zip', {})
        self.assertEqual(status, 200)
        mime, zip_bytes = payload
        self.assertEqual(mime, 'application/zip')
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            names = set(zf.namelist())
            self.assertIn('litepolis-wallet-extension/crypto_core.js', names)
            self.assertIn('litepolis-wallet-extension/popup.js', names)

    def test_quad_address_qr_direct_inscriber_and_two_sided_0x83_atomic_swap(self):
        # 1. Derive Seller (Account 0) and Buyer (Account 1) in Node and verify all 4 address standards
        derive_js = r"""
        require('./wallet-extension/bip39_words.js');
        require('./wallet-extension/crypto_core.js');
        const C = globalThis.LitepolisCrypto;
        (async () => {
          const seed = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
          const seller = await C.deriveDualChainAccount(seed, 0);
          const buyer = await C.deriveDualChainAccount(seed, 1);
          const qr = C.encodeQrMatrix('litecoin:' + seller.ltcAddress);
          const insc = C.buildAndSignOrdinalInscription({
            fundingUtxos: [{ txid: '77'.repeat(32), vout: 0, valueLits: 600000 }],
            contentType: 'text/plain;charset=utf-8',
            payloadBytes: C.utf8ToBytes('{"p":"ltc-20","op":"mint","tick":"mweb","amt":"1000"}'),
            recipientAddress: seller.taprootAddress,
            changeAddress: seller.ltcAddress,
            feeRateLitVb: 1,
            ltcPrivHex: seller.ltcPrivHex,
            taprootPrivHex: seller.taprootPrivHex,
          });
          const abi = C.encodeInswapCalldata({
            poolId: 'wlite-zkltc', side: 'BUY', amountInWei: 1000000000000000000n,
            minOutUnits: 9000000, recipientEvm: buyer.evmAddress,
          });
          console.log(JSON.stringify({ seller, buyer, qrSize: qr.length, insc, abiData: abi.dataHex }));
        })();
        """
        data = json.loads(subprocess.check_output(['node', '-e', derive_js], cwd=str(ROOT_DIR), text=True).strip())
        seller, buyer = data['seller'], data['buyer']
        self.assertTrue(seller['ltcAddress'].startswith('ltc1q'))
        self.assertTrue(seller['taprootAddress'].startswith('ltc1p'))
        self.assertTrue(seller['legacyAddress'].startswith('L'))
        self.assertEqual(seller['evmAddress'], '0x9858EfFD232B4033E47d90003D41EC34EcaEda94')
        self.assertGreaterEqual(data['qrSize'], 29)
        self.assertTrue(data['insc']['inscriptionId'].endswith('i0'))
        self.assertTrue(data['insc']['commitRawTxHex'].startswith('020000000001'))
        self.assertTrue(data['insc']['revealRawTxHex'].startswith('020000000001'))
        self.assertTrue(data['abiData'].startswith('0x') and len(data['abiData']) == 2 + 8 + 64 * 3)

        # Verify Python consensus codec accepts both SegWit ltc1q AND Taproot ltc1p!
        self.assertEqual(config.inspect_address(seller['ltcAddress'], 'main')['script_pubkey'], seller['ltcScriptPubKeyHex'])
        self.assertEqual(config.inspect_address(seller['taprootAddress'], 'main')['script_pubkey'], seller['taprootScriptPubKeyHex'])

        # 2. Full Two-Sided Atomic Swap Round-Trip:
        #    Seller prepares Maker 0x83 PSBT -> Signs 0x83 in Wallet -> Publishes Listing ->
        #    Buyer builds Buy PSBT -> Co-signs Buyer inputs while preserving Seller's 0x83 signature!
        with tempfile.TemporaryDirectory() as td:
            eng = market_engine.MarketEngine(Path(td) / 'atomic.sqlite3', gateway=permavault.Gateway(fetcher=lambda *a, **k: (404, b'{}')), fetcher_json=lambda *a, **k: {})
            prep = eng.prepare_maker_psbt({
                'category': 'ltc20',
                'asset_name': 'lite',
                'amount': 4000,
                'price_ltc': 0.44,
                'seller_address': seller['ltcAddress'],
            })
            seller_sign_js = f"""
            require('./wallet-extension/bip39_words.js');
            require('./wallet-extension/crypto_core.js');
            const C = globalThis.LitepolisCrypto;
            const res = C.signPsbtWithAccount({json.dumps(prep['maker_psbt']['psbt_base64'])}, {json.dumps(seller['ltcPrivHex'])}, {{ sighashType: 0x83 }});
            console.log(JSON.stringify(res));
            """
            seller_signed = json.loads(subprocess.check_output(['node', '-e', seller_sign_js], cwd=str(ROOT_DIR), text=True).strip())

            created = eng.create_listing({
                'category': 'ltc20',
                'asset_name': 'lite',
                'amount': 4000,
                'price_ltc': 0.44,
                'seller_address': seller['ltcAddress'],
                'outpoint': prep['outpoint'],
                'signed_maker_psbt_base64': seller_signed['signedPsbtBase64'],
            })
            self.assertTrue(created['maker_signed'])
            self.assertIn('0x83', created['listing']['tag_zh'])

            buy_psbt = eng.build_buy_psbt({
                'buyer_address': buyer['ltcAddress'],
                'feerate_lit_vb': 1,
                'vip': True,
                'items': [{
                    'id': created['listing']['listing_id'],
                    'price_ltc': 0.44,
                    'seller_address': seller['ltcAddress'],
                    'outpoint': created['listing']['outpoint'],
                }],
            })
            self.assertEqual(buy_psbt['maker_presigned_count'], 1)

            buyer_cosign_js = f"""
            require('./wallet-extension/bip39_words.js');
            require('./wallet-extension/crypto_core.js');
            const C = globalThis.LitepolisCrypto;
            const res = C.signPsbtWithAccount({json.dumps(buy_psbt['psbt_base64'])}, {json.dumps(buyer['ltcPrivHex'])}, {{ signAllIfDemo: false }});
            console.log(JSON.stringify(res));
            """
            merged = json.loads(subprocess.check_output(['node', '-e', buyer_cosign_js], cwd=str(ROOT_DIR), text=True).strip())
            self.assertEqual(merged['preservedMakerInputs'], 1)
            self.assertEqual(merged['signedInputs'], 2)  # Buyer Input 0 (FIFO pad) + Buyer Input 2 (funding)
            self.assertTrue(merged['signedRawTxHex'].startswith('020000000001'))


if __name__ == '__main__':
    unittest.main()
