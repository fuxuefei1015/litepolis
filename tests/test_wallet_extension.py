"""Automated verification for Litepolis Wallet (Manifest V3 Extension + Dual-Chain Crypto Core + BIP-174 PSBT Interop)."""
import io
import json
from pathlib import Path
import subprocess
import unittest
import zipfile

from litesight import api, config, psbt

ROOT_DIR = Path(__file__).resolve().parent.parent
EXT_DIR = ROOT_DIR / 'wallet-extension'


class WalletExtensionAndCryptoTests(unittest.TestCase):
    def test_manifest_v3_and_zip_packaging_route(self):
        manifest_path = EXT_DIR / 'manifest.json'
        self.assertTrue(manifest_path.is_file())
        manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
        self.assertEqual(manifest['manifest_version'], 3)
        self.assertEqual(manifest['action']['default_popup'], 'popup.html')
        self.assertEqual(manifest['background']['service_worker'], 'background.js')
        self.assertIn("script-src 'self'", manifest['content_security_policy']['extension_pages'])

        for sz in (16, 48, 128):
            icon_bytes = (EXT_DIR / 'icons' / f'icon{sz}.png').read_bytes()
            self.assertTrue(icon_bytes.startswith(b'\x89PNG\r\n\x1a\n'))

        status, payload = api.route_live('/v1/live/wallet-extension.zip', {})
        self.assertEqual(status, 200)
        mime, zip_bytes = payload
        self.assertEqual(mime, 'application/zip')
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            names = set(zf.namelist())
            for req in (
                'litepolis-wallet-extension/manifest.json',
                'litepolis-wallet-extension/popup.html',
                'litepolis-wallet-extension/popup.css',
                'litepolis-wallet-extension/popup.js',
                'litepolis-wallet-extension/crypto_core.js',
                'litepolis-wallet-extension/bip39_words.js',
                'litepolis-wallet-extension/background.js',
                'litepolis-wallet-extension/content_script.js',
                'litepolis-wallet-extension/inpage_provider.js',
                'litepolis-wallet-extension/icons/icon128.png',
            ):
                self.assertIn(req, names)

    def test_bip39_bip84_ltc_bip44_litvm_and_python_psbt_signing_interop(self):
        # 1. Derive official test vector in Node and cross-verify with Python's Litecoin address codec
        script = r"""
        require('./wallet-extension/bip39_words.js');
        require('./wallet-extension/crypto_core.js');
        const C = globalThis.LitepolisCrypto;
        (async () => {
          const seed = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
          const fresh = C.generateMnemonic(128);
          if (!C.validateMnemonic(fresh) || C.validateMnemonic('abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon')) {
            throw new Error('BIP-39 checksum guard failed');
          }
          const a0 = await C.deriveDualChainAccount(seed, 0);
          const a1 = await C.deriveDualChainAccount(seed, 1);
          const vault = await C.encryptVault({ mnemonic: seed }, 'StrongPass99');
          let wrongRejected = false;
          try { await C.decryptVault(vault, 'WrongPass00'); } catch { wrongRejected = true; }
          if (!wrongRejected) throw new Error('AES-256-GCM failed to reject bad password');
          const dec = await C.decryptVault(vault, 'StrongPass99');
          console.log(JSON.stringify({ a0, a1, decOk: dec.mnemonic === seed }));
        })();
        """
        out = subprocess.check_output(['node', '-e', script], cwd=str(ROOT_DIR), text=True).strip()
        res = json.loads(out)
        self.assertTrue(res['decOk'])
        a0 = res['a0']
        self.assertEqual(a0['evmAddress'], '0x9858EfFD232B4033E47d90003D41EC34EcaEda94')
        self.assertNotEqual(a0['ltcAddress'], res['a1']['ltcAddress'])

        # Cross-verify Litecoin Bech32 address & P2WPKH scriptPubKey against Python consensus module
        ltc_info = config.inspect_address(a0['ltcAddress'], 'main')
        self.assertEqual(ltc_info['script_pubkey'], a0['ltcScriptPubKeyHex'])

        # 2. Construct an unsigned BIP-174 PSBT in Python (`litesight.psbt.encode_bip174_psbt`)
        #    and sign it inside `LitepolisCrypto.signPsbtWithAccount`!
        unsigned = psbt.encode_bip174_psbt(
            inputs=[{
                'txid': 'ab' * 32,
                'vout': 1,
                'value_lits': 500_000,
                'script_pubkey': bytes.fromhex(a0['ltcScriptPubKeyHex']),
            }],
            outputs=[
                {
                    'value_lits': 350_000,
                    'script_pubkey': bytes.fromhex(config.inspect_address('ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq', 'main')['script_pubkey']),
                },
                {
                    'value_lits': 148_500,
                    'script_pubkey': bytes.fromhex(a0['ltcScriptPubKeyHex']),
                },
            ],
        )

        sign_script = f"""
        require('./wallet-extension/bip39_words.js');
        require('./wallet-extension/crypto_core.js');
        const C = globalThis.LitepolisCrypto;
        const signed = C.signPsbtWithAccount({json.dumps(unsigned['psbt_base64'])}, {json.dumps(a0['ltcPrivHex'])}, false);
        const evmTx = C.signEip155Transaction({{
          chainId: 4441, nonce: 7, gasPrice: 1000000000n, gasLimit: 42000n,
          to: '0x000000000000000000000000000000000000dEaD', value: 0n, data: '0x1234'
        }}, {json.dumps(a0['evmPrivHex'])});
        console.log(JSON.stringify({{ signed, evmTx }}));
        """
        signed_out = json.loads(subprocess.check_output(['node', '-e', sign_script], cwd=str(ROOT_DIR), text=True).strip())
        s_psbt = signed_out['signed']
        self.assertEqual(s_psbt['signedInputs'], 1)
        self.assertEqual(s_psbt['txid'], unsigned['unsigned_txid'])
        self.assertEqual(s_psbt['feeLits'], 1500)
        # SegWit v0 serialized transaction starts with version 02000000 + marker/flag 0001
        self.assertTrue(s_psbt['signedRawTxHex'].startswith('020000000001'))
        self.assertTrue(signed_out['evmTx']['rawTransaction'].startswith('0xf8'))


if __name__ == '__main__':
    unittest.main()
