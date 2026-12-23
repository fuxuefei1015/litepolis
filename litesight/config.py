"""Litecoin network consensus parameters, address codecs, and safety limits."""
import hashlib
import re

LITS_PER_LTC = 100_000_000
MAX_SUPPLY_LTC = 84_000_000
MAX_LITS = MAX_SUPPLY_LTC * LITS_PER_LTC

HALVING_INTERVAL = 840_000
INITIAL_SUBSIDY_LITS = 50 * LITS_PER_LTC
TARGET_BLOCK_SECONDS = 150  # 2.5 minutes
NEXT_HALVING_HEIGHT = 3_360_000  # Halving #4 (~July 2027: 6.25 -> 3.125 LTC)
MWEB_ACTIVATION_HEIGHT = 2_265_984
ORDINAL_START_HEIGHT_MAIN = 2_465_000

GENESIS = {
    'main': '12a765e31ffd4059bada1e25190f6e98c99d9714d334efa41a195a7e7e04bfe2',
    'test': '4966625a4b2851d9fdee139e56211a0d88575f59ed816ff5e6a63deb4e3e29a0',
    'regtest': '530827f38f93b43ed12af0b3ad25a288dc02ed74d6d7857862df51fc56c416f9',
}

NETWORK_MAGIC = {
    'main': b'\xfb\xc0\xb6\xdb',
    'test': b'\xfd\xd2\xc8\xf1',
    'regtest': b'\xfa\xbf\xb5\xda',
}

HRP = {'main': 'ltc', 'test': 'tltc', 'regtest': 'rltc'}
PREFIX = {
    'main': {48: 'p2pkh', 50: 'p2sh', 5: 'legacy-p2sh'},
    'test': {111: 'p2pkh', 58: 'p2sh', 196: 'legacy-p2sh'},
    'regtest': {111: 'p2pkh', 58: 'p2sh', 196: 'legacy-p2sh'},
}

B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
B32 = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l'
HASH64_RE = re.compile(r'[0-9a-f]{64}\Z')


class ConsensusError(ValueError):
    """Raised when raw block, commitment, or protocol state fails validation."""


def require(condition, message):
    if not condition:
        raise ConsensusError(message)


def sha256d(data):
    return hashlib.sha256(hashlib.sha256(data).digest()).digest()


def _polymod(values):
    chk = 1
    for v in values:
        top = chk >> 25
        chk = ((chk & 0x1FFFFFF) << 5) ^ v
        for i, g in enumerate((0x3B6A57B2, 0x26508E6D, 0x1EA119FA, 0x3D4233DD, 0x2A1462B3)):
            if (top >> i) & 1:
                chk ^= g
    return chk


def _program(words):
    acc = bits = 0
    out = []
    for word in words:
        acc = (acc << 5) | word
        bits += 5
        while bits >= 8:
            bits -= 8
            out.append((acc >> bits) & 255)
        acc &= (1 << bits) - 1
    if bits >= 5 or acc:
        raise ValueError('invalid witness padding')
    return bytes(out)


def inspect_address(address, network='main'):
    """Validate and decode a transparent Litecoin address (ltc1 / L / M / legacy 3)."""
    if network not in HRP:
        raise ValueError('unknown Litecoin network')
    if (
        not isinstance(address, str)
        or not 1 <= len(address) <= 90
        or not address.isascii()
        or any(not 33 <= ord(c) <= 126 for c in address)
    ):
        raise ValueError('invalid transparent address')
    low = address.lower()
    if low.startswith(('ltcmweb1', 'tmweb1', 'ltc1mweb', 'tltc1mweb')):
        raise ValueError('MWEB stealth addresses cannot be queried publicly by design')
    if low.startswith(tuple(hrp + '1' for hrp in HRP.values())):
        if address != low and address != address.upper():
            raise ValueError('mixed Bech32 case')
        hrp, encoded = low.rsplit('1', 1)
        if hrp != HRP[network] or len(encoded) < 7 or any(c not in B32 for c in encoded):
            raise ValueError('invalid witness address or network')
        words = [B32.index(c) for c in encoded]
        version = words[0]
        if version > 1:
            raise ValueError('unsupported witness version')
        check = _polymod([ord(c) >> 5 for c in hrp] + [0] + [ord(c) & 31 for c in hrp] + words)
        if check != (1 if version == 0 else 0x2BC830A3):
            raise ValueError('invalid witness checksum')
        program = _program(words[1:-6])
        if version == 0 and len(program) == 20:
            kind = 'p2wpkh'
        elif version == 0 and len(program) == 32:
            kind = 'p2wsh'
        elif version == 1 and len(program) == 32:
            kind = 'p2tr'
        else:
            raise ValueError('unsupported witness program length')
        script = bytes([0 if version == 0 else 0x51, len(program)]) + program
        return {'address': low, 'network': network, 'kind': kind, 'script_pubkey': script.hex()}

    if len(address) > 35 or any(c not in B58 for c in address):
        raise ValueError('invalid Base58 address')
    number = 0
    for c in address:
        number = number * 58 + B58.index(c)
    raw = b'\x00' * (len(address) - len(address.lstrip('1'))) + number.to_bytes((number.bit_length() + 7) // 8, 'big')
    if len(raw) != 25 or sha256d(raw[:-4])[:4] != raw[-4:]:
        raise ValueError('invalid Base58 checksum or length')
    kind = PREFIX[network].get(raw[0])
    if kind is None:
        raise ValueError('address prefix not supported on this network')
    script = (b'\x76\xa9\x14' + raw[1:21] + b'\x88\xac') if kind == 'p2pkh' else (b'\xa9\x14' + raw[1:21] + b'\x87')
    return {'address': address, 'network': network, 'kind': kind, 'script_pubkey': script.hex()}


def canonical_address(address, network='main'):
    """Normalize Litecoin addresses (mapping legacy `3...` P2SH to canonical `M...` P2SH)."""
    checked = inspect_address(address, network)
    if checked['kind'] != 'legacy-p2sh':
        return checked['address']
    p2sh_ver = next(v for v, k in PREFIX[network].items() if k == 'p2sh')
    script = bytes.fromhex(checked['script_pubkey'])
    payload = bytes([p2sh_ver]) + script[2:22]
    val = int.from_bytes(payload + sha256d(payload)[:4], 'big')
    out = ''
    while val:
        val, d = divmod(val, 58)
        out = B58[d] + out
    return out


def script_to_address(script, network='main'):
    """Convert output scriptPubKey into canonical address or deterministic script/special tag."""
    require(isinstance(script, bytes), 'script must be bytes')
    if script.startswith(b'\x6a'):
        return 'op_return:' + hashlib.sha256(script).hexdigest()[:24], 'op_return'
    if len(script) == 34 and script[:2] == b'\x58\x20':
        return 'mweb_hogaddr:' + script[2:34].hex()[:24], 'mweb_hogaddr'
    if len(script) == 34 and script[:2] == b'\x59\x20':
        return 'mweb_pegin:' + script[2:34].hex()[:24], 'mweb_pegin'
    if (len(script) == 25 and script[:3] == b'\x76\xa9\x14' and script[-2:] == b'\x88\xac') or (
        len(script) == 23 and script[:2] == b'\xa9\x14' and script[-1:] == b'\x87'
    ):
        kind = 'p2pkh' if len(script) == 25 else 'p2sh'
        prefix = next(p for p, k in PREFIX[network].items() if k == kind)
        data = bytes([prefix]) + (script[3:23] if kind == 'p2pkh' else script[2:22])
        v = int.from_bytes(data + sha256d(data)[:4], 'big')
        out = ''
        while v:
            v, x = divmod(v, 58)
            out = B58[x] + out
        return out, kind
    if (len(script), script[:2]) in ((22, b'\x00\x14'), (34, b'\x00\x20'), (34, b'\x51\x20')):
        hrp = HRP[network]
        words = [int(script[0] == 0x51)]
        bits = value = 0
        for byte in script[2:]:
            value = (value << 8) | byte
            bits += 8
            while bits >= 5:
                bits -= 5
                words.append((value >> bits) & 31)
            value &= (1 << bits) - 1
        if bits:
            words.append(value << (5 - bits))
        check = _polymod(
            [ord(c) >> 5 for c in hrp] + [0] + [ord(c) & 31 for c in hrp] + words + [0] * 6
        ) ^ (0x2BC830A3 if words[0] else 1)
        words.extend((check >> (5 * i)) & 31 for i in range(5, -1, -1))
        kind = 'p2tr' if words[0] else ('p2wpkh' if len(script) == 22 else 'p2wsh')
        return hrp + '1' + ''.join(B32[w] for w in words), kind
    return 'script:' + hashlib.sha256(script).hexdigest()[:32], 'nonstandard'


def format_ltc(lits):
    """Format integer litoshis into exact decimal LTC string."""
    sign = '-' if lits < 0 else ''
    v = abs(int(lits))
    whole, frac = divmod(v, LITS_PER_LTC)
    return f'{sign}{whole}' if frac == 0 else f'{sign}{whole}.{frac:08d}'.rstrip('0')
