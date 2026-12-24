"""Offline tests for litesight.permavault (no network: the gateway is mocked)."""
import json
import os
import random
import tempfile
import unittest
from pathlib import Path

from litesight import permavault as pv


def fake_id(n):
    return f'{n:064x}i0'


class FakeGateway(pv.Gateway):
    """Serves a dict of inscription id -> (content_type, bytes) plus a name registry."""

    def __init__(self, contents, names=None, addresses=None):
        self.contents = contents
        self.names = names or {}
        self.addresses = addresses or {}
        super().__init__('https://fake.gateway', fetcher=self._serve)

    def _serve(self, path, accept, max_bytes):
        if path.startswith('/content/'):
            item = self.contents.get(path[len('/content/'):])
            return (200, item[1]) if item else (404, b'')
        if path.startswith('/inscription/'):
            iid = path[len('/inscription/'):]
            item = self.contents.get(iid)
            if not item:
                return 404, b'{}'
            return 200, json.dumps({'id': iid, 'content_type': item[0], 'content_length': len(item[1]),
                                    'height': 2_468_916}).encode()
        if path.startswith('/name/'):
            name = path[len('/name/'):]
            reg = self.names.get(name)
            if reg is None:
                return 404, json.dumps({'name': name, 'status': 'available'}).encode()
            return 200, json.dumps({'status': 'registered', 'name': name, 'registration': reg,
                                    'set': None, 'history': []}).encode()
        if path.startswith('/address/'):
            ins = self.addresses.get(path[len('/address/'):])
            return (200, json.dumps({'inscriptions': ins}).encode()) if ins is not None else (404, b'{}')
        return 404, b''


class NameRuleTests(unittest.TestCase):
    def test_ni_name_rules(self):
        self.assertEqual(pv.normalize_name('  888.LTC\n'), ('888.ltc', None))
        self.assertEqual(pv.normalize_name('\ufeffWhale.Lite'), ('whale.lite', None))
        self.assertEqual(pv.normalize_name('münchen.ltc')[0], 'münchen.ltc')
        for bad in ('abc.com', 'a.b.ltc', 'noending', '.ltc', 'a b.ltc', 'x/y.ltc', 'a\u200b.ltc', '', 'x' * 260 + '.ltc'):
            self.assertIsNone(pv.normalize_name(bad)[0], bad)

    def test_check_names_and_address_first_is_first(self):
        owner = 'ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce'
        contents = {
            fake_id(1): ('text/plain;charset=utf-8', b'888.ltc'),      # the first one
            fake_id(2): ('text/plain;charset=utf-8', b'888.LTC'),      # later duplicate (case-folded)
            fake_id(3): ('image/png', b'\x89PNG'),
            fake_id(4): ('text/plain', b'{"p":"ltc-20","op":"mint"}'),
        }
        names = {'888.ltc': {'id': fake_id(1), 'number': 536731, 'height': 2_468_916, 'owner': owner}}
        gw = FakeGateway(contents, names, {owner: [fake_id(1), fake_id(2), fake_id(3), fake_id(4)]})
        res = pv.check_names(['888.ltc, vault.lite', 'abc.com'], gw)
        self.assertEqual(res['summary'], {'registered': 1, 'available': 1, 'invalid': 1, 'error': 0})
        held = pv.names_held_by(owner, gw)
        self.assertEqual(held['valid_first'], 1)
        self.assertEqual(held['later_duplicate'], 1)
        self.assertEqual(held['names'][0]['inscription_id'], fake_id(1))
        with self.assertRaises(pv.PermavaultError):
            pv.names_held_by('not-an-address', gw)


class FeeModelTests(unittest.TestCase):
    def test_calibrated_on_real_litecoin_fragment(self):
        # Real BAWK 2B fragment: 396,928 bytes paid 99,951 lits at 1 lit/vB (reveal tx).
        self.assertLess(abs(pv.reveal_vbytes(396_928) - 99_951), 100)

    def test_bawk_scale_cost(self):
        # 413.4 MB ≈ 1.04 LTC at 1 lit/vB; at ~$42/LTC that is the "$42" BAWK reported.
        q = pv.quote_sizes([380_000] * 1088, fee_rate=1, ltc_usd=42.0)
        self.assertTrue(40 < q['network_fee_usd'] < 50, q['network_fee_usd'])

    def test_quote_bytes_includes_parity_and_manifest(self):
        q = pv.quote_bytes(10_000_000, group_size=16)
        self.assertEqual(q['data_chunks'], 27)
        self.assertEqual(q['parity_chunks'], 2)
        self.assertEqual(q['inscriptions'], 30)
        with self.assertRaises(pv.PermavaultError):
            pv.quote_bytes(10**12)


class ArchiveRoundTripTests(unittest.TestCase):
    def setUp(self):
        rnd = random.Random(7)
        self.data = bytes(rnd.getrandbits(8) for _ in range(250_000)) + b'family tree ' * 20_000

    def _inscribe(self, plan, chunks, parity):
        contents, chunk_ids, parity_ids = {}, [], []
        for i, c in enumerate(chunks):
            contents[fake_id(1000 + i)] = ('application/octet-stream', c)
            chunk_ids.append(fake_id(1000 + i))
        for g, p in enumerate(parity):
            contents[fake_id(5000 + g)] = ('application/octet-stream', p)
            parity_ids.append(fake_id(5000 + g))
        manifest = pv.finalize_manifest(plan, chunk_ids, parity_ids)
        contents[fake_id(9)] = ('application/json', json.dumps(manifest).encode())
        return contents

    def test_pack_inscribe_restore_with_damage(self):
        plan, chunks, parity = pv.pack(self.data, name='zupu.pdf', chunk_size=20_000, group_size=4)
        self.assertEqual(plan['encoding'], 'gzip')
        contents = self._inscribe(plan, chunks, parity)
        # lose one chunk in group 0 and corrupt one chunk in group 1
        del contents[fake_id(1000)]
        cid = fake_id(1005)
        contents[cid] = (contents[cid][0], b'X' + contents[cid][1][1:])
        gw = FakeGateway(contents)
        m, out, report = pv.restore_from_gateway(fake_id(9), gw)
        self.assertEqual(out, self.data)
        self.assertEqual(sorted(report['repaired']), [0, 5])
        self.assertTrue(report['verified'])
        # two losses in the same group can't be repaired
        del contents[fake_id(1001)]
        with self.assertRaises(pv.PermavaultError):
            pv.restore_from_gateway(fake_id(9), FakeGateway(contents))

    def test_package_files_and_local_restore(self):
        with tempfile.TemporaryDirectory() as d:
            plan, chunks, parity = pv.pack(self.data, name='album.zip', chunk_size=50_000, group_size=8, compression='xz')
            files, q = pv.write_package(d, plan, chunks, parity)
            self.assertEqual(len(files), len(chunks) + len(parity))
            batch = Path(d, 'ord-batch.yaml').read_text()
            self.assertIn('mode: separate-outputs', batch)
            os.remove(Path(d, 'chunks', '000001.bin'))
            out = Path(d, 'restored.bin')
            pv.main(['restore-local', d, '--out', str(out)])
            self.assertEqual(out.read_bytes(), self.data)

    def test_incompressible_data_is_stored_raw(self):
        rnd = random.Random(1)
        blob = bytes(rnd.getrandbits(8) for _ in range(30_000))
        plan, _, _ = pv.pack(blob, name='photo.jpg', chunk_size=10_000)
        self.assertEqual(plan['encoding'], 'none')

    def test_manifest_guard(self):
        with self.assertRaises(pv.PermavaultError):
            pv.parse_manifest(b'{"p":"other"}')
        with self.assertRaises(pv.PermavaultError):
            pv.finalize_manifest({'chunks': [{}], 'parity': []}, ['bad'], [])


if __name__ == '__main__':
    unittest.main()
