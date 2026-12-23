"""Litesight Unified Incremental SQLite Indexer: L1 UTXOs, MWEB Shield Analytics, Whale Alerts, LTC-20, .ltc/.lite/.lits SNS & Number Clubs."""
import argparse
from contextlib import contextmanager
import hashlib
import json
from pathlib import Path
import sqlite3
import sys
import time

if sys.version_info < (3, 11):
    raise RuntimeError('Litesight requires Python 3.11+')

from . import artifacts, wire
from .config import (
    ConsensusError,
    GENESIS,
    LITS_PER_LTC,
    MAX_LITS,
    ORDINAL_START_HEIGHT_MAIN,
    canonical_address,
    format_ltc,
    require,
    script_to_address,
)
from .rpc import ReadOnlyCoreRPC

SCHEMA = 'litesight-fullstack-v1'
APP_ID = 0x4C535431  # 'LST1'
MAX_ROLLBACK = 144
MAX_BATCH = 4096
WHALE_THRESHOLD_LITS = 1_000 * LITS_PER_LTC  # 1,000 LTC
ZERO_HASH = '0' * 64

DDL = (
    'CREATE TABLE meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)',
    (
        'CREATE TABLE blocks ('
        'height INTEGER PRIMARY KEY, '
        'hash TEXT UNIQUE NOT NULL, '
        'parent TEXT NOT NULL, '
        'block_time INTEGER NOT NULL, '
        'tx_count INTEGER NOT NULL, '
        'raw_bytes INTEGER NOT NULL, '
        'total_out_lits INTEGER NOT NULL, '
        'mweb_status TEXT NOT NULL, '
        'mweb_header_hash TEXT, '
        'mweb_supply_lits INTEGER NOT NULL, '
        'mweb_net_flow_lits INTEGER NOT NULL, '
        'mweb_peg_in_lits INTEGER NOT NULL, '
        'mweb_peg_out_lits INTEGER NOT NULL, '
        'artifacts_count INTEGER NOT NULL, '
        'block_digest TEXT NOT NULL)'
    ),
    (
        'CREATE TABLE txs ('
        'txid TEXT PRIMARY KEY NOT NULL, '
        'wtxid TEXT NOT NULL, '
        'height INTEGER NOT NULL, '
        'tx_index INTEGER NOT NULL, '
        'is_coinbase INTEGER NOT NULL, '
        'is_hogex INTEGER NOT NULL, '
        'vin_count INTEGER NOT NULL, '
        'vout_count INTEGER NOT NULL, '
        'in_lits INTEGER NOT NULL, '
        'out_lits INTEGER NOT NULL, '
        'fee_lits INTEGER NOT NULL, '
        'size_bytes INTEGER NOT NULL)'
    ),
    'CREATE INDEX txs_height ON txs(height, tx_index)',
    (
        'CREATE TABLE utxos ('
        'txid TEXT NOT NULL, '
        'vout INTEGER NOT NULL, '
        'value INTEGER NOT NULL, '
        'address TEXT NOT NULL, '
        'script_kind TEXT NOT NULL, '
        'script BLOB NOT NULL, '
        'coinbase INTEGER NOT NULL, '
        'created_height INTEGER NOT NULL, '
        'spent_height INTEGER, '
        'PRIMARY KEY(txid, vout)) WITHOUT ROWID'
    ),
    'CREATE INDEX utxos_addr_live ON utxos(address) WHERE spent_height IS NULL',
    'CREATE INDEX utxos_created ON utxos(created_height)',
    'CREATE INDEX utxos_spent ON utxos(spent_height) WHERE spent_height IS NOT NULL',
    (
        'CREATE TABLE whale_alerts ('
        'seq INTEGER PRIMARY KEY AUTOINCREMENT, '
        'height INTEGER NOT NULL, '
        'block_time INTEGER NOT NULL, '
        'txid TEXT NOT NULL, '
        'alert_kind TEXT NOT NULL, '
        'amount_lits INTEGER NOT NULL, '
        'primary_address TEXT)'
    ),
    'CREATE INDEX whales_height ON whale_alerts(height DESC)',
    (
        'CREATE TABLE inscriptions ('
        'serial INTEGER PRIMARY KEY AUTOINCREMENT, '
        'id TEXT UNIQUE NOT NULL, '
        'height INTEGER NOT NULL, '
        'txid TEXT NOT NULL, '
        'vout INTEGER, '
        'pos INTEGER, '
        'current_txid TEXT, '
        'current_vout INTEGER, '
        'current_pos INTEGER, '
        'owner TEXT, '
        'artifact_kind TEXT NOT NULL, '
        'label TEXT, '
        'is_canonical INTEGER NOT NULL, '
        'is_protected INTEGER NOT NULL, '
        'status TEXT NOT NULL, '
        'detail TEXT NOT NULL, '
        'spent_to_fee INTEGER NOT NULL DEFAULT 0)'
    ),
    'CREATE INDEX ins_owner ON inscriptions(owner)',
    'CREATE INDEX ins_live_utxo ON inscriptions(current_txid, current_vout) WHERE spent_to_fee=0 AND current_txid IS NOT NULL',
    'CREATE INDEX ins_height ON inscriptions(height)',
    (
        'CREATE TABLE sns_names ('
        'domain TEXT PRIMARY KEY NOT NULL, '
        'tld TEXT NOT NULL, '
        'inscription_id TEXT NOT NULL, '
        'serial INTEGER NOT NULL, '
        'registered_height INTEGER NOT NULL, '
        'owner TEXT NOT NULL, '
        'is_premium INTEGER NOT NULL)'
    ),
    'CREATE INDEX sns_owner ON sns_names(owner)',
    'CREATE INDEX sns_tld ON sns_names(tld)',
    (
        'CREATE TABLE number_clubs ('
        'number_text TEXT PRIMARY KEY NOT NULL, '
        'digits INTEGER NOT NULL, '
        'club TEXT NOT NULL, '
        'pattern TEXT NOT NULL, '
        'is_premium INTEGER NOT NULL, '
        'inscription_id TEXT NOT NULL, '
        'serial INTEGER NOT NULL, '
        'registered_height INTEGER NOT NULL, '
        'owner TEXT NOT NULL)'
    ),
    'CREATE INDEX num_owner ON number_clubs(owner)',
    (
        'CREATE TABLE ltc20_tokens ('
        'ticker TEXT PRIMARY KEY NOT NULL, '
        'decimals INTEGER NOT NULL, '
        'maximum_text TEXT NOT NULL, '
        'mint_limit_text TEXT NOT NULL, '
        'minted_text TEXT NOT NULL, '
        'self_mint INTEGER NOT NULL, '
        'deploy_id TEXT NOT NULL, '
        'deploy_height INTEGER NOT NULL)'
    ),
    (
        'CREATE TABLE ltc20_balances ('
        'ticker TEXT NOT NULL, '
        'owner TEXT NOT NULL, '
        'available_text TEXT NOT NULL, '
        'transferable_text TEXT NOT NULL, '
        'PRIMARY KEY(ticker, owner)) WITHOUT ROWID'
    ),
    'CREATE INDEX ltc20_bal_owner ON ltc20_balances(owner)',
    (
        'CREATE TABLE ltc20_marks ('
        'id TEXT PRIMARY KEY NOT NULL, '
        'txid TEXT NOT NULL, '
        'vout INTEGER NOT NULL, '
        'pos INTEGER NOT NULL, '
        'ticker TEXT NOT NULL, '
        'owner TEXT NOT NULL, '
        'amount_text TEXT NOT NULL, '
        'created_height INTEGER NOT NULL, '
        'spent_height INTEGER)'
    ),
    'CREATE INDEX ltc20_marks_live ON ltc20_marks(txid, vout) WHERE spent_height IS NULL',
    (
        'CREATE TABLE artifact_events ('
        'seq INTEGER PRIMARY KEY AUTOINCREMENT, '
        'height INTEGER NOT NULL, '
        'txid TEXT NOT NULL, '
        'inscription_id TEXT NOT NULL, '
        'category TEXT NOT NULL, '
        'action TEXT NOT NULL, '
        'symbol TEXT, '
        'actor TEXT, '
        'recipient TEXT, '
        'amount_display TEXT, '
        'status TEXT NOT NULL, '
        'detail TEXT NOT NULL)'
    ),
    'CREATE INDEX aev_height ON artifact_events(height DESC)',
    'CREATE INDEX aev_actor ON artifact_events(actor)',
    'CREATE INDEX aev_recipient ON artifact_events(recipient)',
    # Undo tables for instant atomic reorg rollback
    (
        'CREATE TABLE undo_tokens ('
        'height INTEGER NOT NULL, ticker TEXT NOT NULL, existed INTEGER NOT NULL, '
        'decimals INTEGER, maximum_text TEXT, mint_limit_text TEXT, minted_text TEXT, '
        'self_mint INTEGER, deploy_id TEXT, deploy_height INTEGER, '
        'PRIMARY KEY(height, ticker)) WITHOUT ROWID'
    ),
    (
        'CREATE TABLE undo_balances ('
        'height INTEGER NOT NULL, ticker TEXT NOT NULL, owner TEXT NOT NULL, existed INTEGER NOT NULL, '
        'available_text TEXT, transferable_text TEXT, '
        'PRIMARY KEY(height, ticker, owner)) WITHOUT ROWID'
    ),
    (
        'CREATE TABLE undo_inscriptions ('
        'height INTEGER NOT NULL, id TEXT NOT NULL, '
        'prev_txid TEXT, prev_vout INTEGER, prev_pos INTEGER, prev_owner TEXT, prev_spent_fee INTEGER, '
        'PRIMARY KEY(height, id)) WITHOUT ROWID'
    ),
    (
        'CREATE TABLE undo_sns ('
        'height INTEGER NOT NULL, domain TEXT NOT NULL, existed INTEGER NOT NULL, prev_owner TEXT, '
        'PRIMARY KEY(height, domain)) WITHOUT ROWID'
    ),
    (
        'CREATE TABLE undo_numbers ('
        'height INTEGER NOT NULL, number_text TEXT NOT NULL, existed INTEGER NOT NULL, prev_owner TEXT, '
        'PRIMARY KEY(height, number_text)) WITHOUT ROWID'
    ),
)


def _digest(obj):
    raw = json.dumps(obj, sort_keys=True, separators=(',', ':'), allow_nan=False).encode('utf-8')
    return hashlib.sha256(raw).hexdigest()


def _locate_litoshi(values, offset):
    rem = offset
    for vout, val in enumerate(values):
        if rem < val:
            return 'output', vout, rem
        rem -= val
    return 'fee', None, None


class LitesightIndex:
    """Full-Stack Litecoin SQLite WAL Indexer with Undo-Log Reorg Rollback."""

    def __init__(self, db_path, network='main', *, profile='ord_metaprotocols', utxo_retention=MAX_ROLLBACK, ordinal_start_height=0):
        require(network in GENESIS, 'unknown network')
        require(profile in artifacts.PROFILES, 'unknown LTC-20 profile')
        self.db_path = Path(db_path).resolve()
        self.network = network
        self.profile = profile
        self.utxo_retention = utxo_retention
        self.ordinal_start_height = ordinal_start_height

        create = not self.db_path.exists()
        if create:
            self.db_path.parent.mkdir(parents=True, exist_ok=True)
            with self.db_path.open('xb'):
                pass

        self.db = sqlite3.connect(
            self.db_path.as_uri() + '?mode=rw',
            uri=True,
            isolation_level=None,
            timeout=10,
            check_same_thread=False,
        )
        try:
            self.db.execute('PRAGMA trusted_schema=OFF')
            self.db.execute('PRAGMA journal_mode=WAL')
            self.db.execute('PRAGMA synchronous=FULL')
            if create:
                with self.write_tx():
                    for stmt in DDL:
                        self.db.execute(stmt)
                    self.db.execute(f'PRAGMA application_id={APP_ID}')
                    self.db.executemany('INSERT INTO meta VALUES (?,?)', [
                        ('schema', SCHEMA),
                        ('network', network),
                        ('genesis', GENESIS[network]),
                        ('profile', profile),
                    ])
            require(self.db.execute('PRAGMA application_id').fetchone() == (APP_ID,), 'wrong database application_id')
            meta = dict(self.db.execute('SELECT key, value FROM meta'))
            require(
                meta.get('schema') == SCHEMA and meta.get('network') == network and meta.get('profile') == profile,
                'database network/profile mismatch',
            )
        except BaseException:
            self.close()
            raise

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.close()

    def close(self):
        self.db.close()

    @contextmanager
    def write_tx(self):
        self.db.execute('BEGIN IMMEDIATE')
        try:
            yield
            self.db.execute('COMMIT')
        except BaseException:
            if self.db.in_transaction:
                self.db.execute('ROLLBACK')
            raise

    def tip(self):
        row = self.db.execute('SELECT height, hash, block_time FROM blocks ORDER BY height DESC LIMIT 1').fetchone()
        return row if row else (0, GENESIS[self.network], 1317972665)

    # --- Undo Log Helpers ---

    def _undo_token(self, height, ticker):
        if self.db.execute('SELECT 1 FROM undo_tokens WHERE height=? AND ticker=?', (height, ticker)).fetchone():
            return
        cur = self.db.execute(
            'SELECT decimals, maximum_text, mint_limit_text, minted_text, self_mint, deploy_id, deploy_height FROM ltc20_tokens WHERE ticker=?',
            (ticker,),
        ).fetchone()
        if cur is None:
            self.db.execute('INSERT INTO undo_tokens VALUES (?,?,0,NULL,NULL,NULL,NULL,NULL,NULL,NULL)', (height, ticker))
        else:
            self.db.execute('INSERT INTO undo_tokens VALUES (?,?,1,?,?,?,?,?,?,?)', (height, ticker, *cur))

    def _undo_balance(self, height, ticker, owner):
        if self.db.execute('SELECT 1 FROM undo_balances WHERE height=? AND ticker=? AND owner=?', (height, ticker, owner)).fetchone():
            return
        cur = self.db.execute('SELECT available_text, transferable_text FROM ltc20_balances WHERE ticker=? AND owner=?', (ticker, owner)).fetchone()
        if cur is None:
            self.db.execute('INSERT INTO undo_balances VALUES (?,?,?,0,NULL,NULL)', (height, ticker, owner))
        else:
            self.db.execute('INSERT INTO undo_balances VALUES (?,?,?,1,?,?)', (height, ticker, owner, *cur))

    def _undo_inscription_move(self, height, ins_id):
        if self.db.execute('SELECT 1 FROM undo_inscriptions WHERE height=? AND id=?', (height, ins_id)).fetchone():
            return
        cur = self.db.execute(
            'SELECT current_txid, current_vout, current_pos, owner, spent_to_fee FROM inscriptions WHERE id=?',
            (ins_id,),
        ).fetchone()
        if cur is not None:
            self.db.execute('INSERT INTO undo_inscriptions VALUES (?,?,?,?,?,?,?)', (height, ins_id, *cur))

    def _undo_sns(self, height, domain):
        if self.db.execute('SELECT 1 FROM undo_sns WHERE height=? AND domain=?', (height, domain)).fetchone():
            return
        cur = self.db.execute('SELECT owner FROM sns_names WHERE domain=?', (domain,)).fetchone()
        if cur is None:
            self.db.execute('INSERT INTO undo_sns VALUES (?,?,0,NULL)', (height, domain))
        else:
            self.db.execute('INSERT INTO undo_sns VALUES (?,?,1,?)', (height, domain, cur[0]))

    def _undo_number(self, height, num_text):
        if self.db.execute('SELECT 1 FROM undo_numbers WHERE height=? AND number_text=?', (height, num_text)).fetchone():
            return
        cur = self.db.execute('SELECT owner FROM number_clubs WHERE number_text=?', (num_text,)).fetchone()
        if cur is None:
            self.db.execute('INSERT INTO undo_numbers VALUES (?,?,0,NULL)', (height, num_text))
        else:
            self.db.execute('INSERT INTO undo_numbers VALUES (?,?,1,?)', (height, num_text, cur[0]))

    def _get_ltc20_bal(self, ticker, owner):
        row = self.db.execute('SELECT available_text, transferable_text FROM ltc20_balances WHERE ticker=? AND owner=?', (ticker, owner)).fetchone()
        return (int(row[0]), int(row[1])) if row else (0, 0)

    def _set_ltc20_bal(self, height, ticker, owner, avail, transf):
        require(avail >= 0 and transf >= 0, 'negative LTC-20 balance')
        self._undo_balance(height, ticker, owner)
        if avail == 0 and transf == 0:
            self.db.execute('DELETE FROM ltc20_balances WHERE ticker=? AND owner=?', (ticker, owner))
        else:
            self.db.execute(
                'INSERT INTO ltc20_balances VALUES (?,?,?,?) '
                'ON CONFLICT(ticker, owner) DO UPDATE SET available_text=excluded.available_text, transferable_text=excluded.transferable_text',
                (ticker, owner, str(avail), str(transf)),
            )

    def _log_artifact_event(self, height, txid, ins_id, category, action, symbol, actor, recipient, amount_disp, status, detail):
        self.db.execute(
            'INSERT INTO artifact_events (height, txid, inscription_id, category, action, symbol, actor, recipient, amount_display, status, detail) '
            'VALUES (?,?,?,?,?,?,?,?,?,?,?)',
            (height, txid, ins_id, category, action, symbol, actor, recipient, amount_disp, status, detail),
        )

    def _process_ltc20_reveal(self, height, txid, ins_id, outcome, owner, text):
        """Evaluate LTC-20 deploy/mint/transfer and return (is_canonical, is_protected, label, status, detail, mark_tuple_or_None)."""
        if outcome == 'fee':
            self._log_artifact_event(height, txid, ins_id, 'LTC20', 'inscribe', None, None, None, None, 'ignored', 'landed in fee')
            return 0, 0, 'ltc-20', 'ignored', 'reveal landed in fee', None
        try:
            obj, tick = artifacts.parse_ltc20_payload(text, self.profile)
            op = obj['op']
            allow_lz = self.profile != 'strict_v0116'
            allow_num = self.profile == 'noshi_compat'
            max_int = artifacts.INT64 if self.profile == 'noshi_compat' else artifacts.UINT64

            if op == 'deploy':
                if self.db.execute('SELECT 1 FROM ltc20_tokens WHERE ticker=?', (tick,)).fetchone():
                    raise artifacts.RuleError('ticker already deployed')
                dec = artifacts.parse_ltc20_decimals(obj, self.profile)
                maximum = artifacts.parse_units(obj.get('max'), dec, allow_leading_zeros=allow_lz, allow_numeric=allow_num, max_integer=max_int)
                if 'lim' not in obj:
                    limit = maximum
                else:
                    lv = artifacts.parse_units(
                        obj.get('lim'), dec, allow_leading_zeros=allow_lz, allow_numeric=allow_num, max_integer=max_int,
                        allow_zero=(self.profile == 'noshi_compat'),
                    )
                    limit = maximum if (lv == 0 and self.profile == 'noshi_compat') else lv
                if self.profile == 'strict_v0116' and limit > maximum:
                    raise artifacts.RuleError('limit exceeds max')
                self._undo_token(height, tick)
                self.db.execute(
                    'INSERT INTO ltc20_tokens VALUES (?,?,?,?,?,?,?,?)',
                    (tick, dec, str(maximum), str(limit), '0', int(obj.get('self_mint') == 'true'), ins_id, height),
                )
                disp = artifacts.format_units(maximum, dec)
                self._log_artifact_event(height, txid, ins_id, 'LTC20', 'deploy', tick, owner, None, disp, 'accepted', f'deploy {tick}')
                # Canonical deploy inscription is protected heritage
                return 1, 1, f'deploy:{tick}', 'accepted', f'deploy {tick}', None

            tok = self.db.execute('SELECT decimals, maximum_text, mint_limit_text, minted_text FROM ltc20_tokens WHERE ticker=?', (tick,)).fetchone()
            if tok is None:
                raise artifacts.RuleError('unknown ticker')
            dec, max_s, lim_s, minted_s = tok
            maximum, limit, minted = int(max_s), int(lim_s), int(minted_s)
            amt = artifacts.parse_units(obj.get('amt'), dec, allow_leading_zeros=allow_lz, allow_numeric=allow_num, max_integer=max_int)

            if op == 'mint':
                if amt > limit:
                    raise artifacts.RuleError('over mint limit')
                actual = min(amt, maximum - minted)
                if actual <= 0:
                    raise artifacts.RuleError('minted out')
                self._undo_token(height, tick)
                self.db.execute('UPDATE ltc20_tokens SET minted_text=? WHERE ticker=?', (str(minted + actual), tick))
                av, tr = self._get_ltc20_bal(tick, owner)
                self._set_ltc20_bal(height, tick, owner, av + actual, tr)
                disp = artifacts.format_units(actual, dec)
                self._log_artifact_event(height, txid, ins_id, 'LTC20', 'mint', tick, owner, None, disp, 'accepted', f'mint {disp} {tick}')
                # Note: Once an LTC-20 mint is credited to accounting balance, its receipt UTXO no longer carries the token balance!
                # Only live unspent `transfer` inscriptions carry transferable balance on the UTXO itself.
                return 1, 0, f'mint:{tick}', 'accepted', f'mint {disp} {tick}', None

            # transfer -> reserves balance onto this UTXO (MUST BE PROTECTED until spent!)
            av, tr = self._get_ltc20_bal(tick, owner)
            if av < amt:
                raise artifacts.RuleError('insufficient available balance')
            self._set_ltc20_bal(height, tick, owner, av - amt, tr + amt)
            disp = artifacts.format_units(amt, dec)
            self._log_artifact_event(height, txid, ins_id, 'LTC20', 'transfer_inscribe', tick, owner, None, disp, 'accepted', f'reserve {disp} {tick}')
            return 1, 1, f'transfer:{tick}', 'accepted', f'reserve {disp} {tick}', (tick, owner, str(amt))
        except artifacts.RuleError as err:
            self._log_artifact_event(height, txid, ins_id, 'LTC20', 'inscribe', None, owner, None, None, 'ignored', str(err))
            return 0, 0, 'ltc-20:invalid', 'ignored', str(err), None

    def rewind(self, fork_height):
        """Atomic O(reorg_depth) rollback restoring exact pre-fork balances, SNS domains, Number Clubs, and UTXOs."""
        heights = [r[0] for r in self.db.execute('SELECT height FROM blocks WHERE height>? ORDER BY height DESC', (fork_height,))]
        for h in heights:
            for tick, ex, dec, mx, lm, mn, sm, did, dh in self.db.execute('SELECT ticker, existed, decimals, maximum_text, mint_limit_text, minted_text, self_mint, deploy_id, deploy_height FROM undo_tokens WHERE height=?', (h,)):
                if ex:
                    self.db.execute('INSERT OR REPLACE INTO ltc20_tokens VALUES (?,?,?,?,?,?,?,?)', (tick, dec, mx, lm, mn, sm, did, dh))
                else:
                    self.db.execute('DELETE FROM ltc20_tokens WHERE ticker=?', (tick,))
            for tick, ow, ex, av, tr in self.db.execute('SELECT ticker, owner, existed, available_text, transferable_text FROM undo_balances WHERE height=?', (h,)):
                if ex:
                    self.db.execute('INSERT OR REPLACE INTO ltc20_balances VALUES (?,?,?,?)', (tick, ow, av, tr))
                else:
                    self.db.execute('DELETE FROM ltc20_balances WHERE ticker=? AND owner=?', (tick, ow))
            for dom, ex, pow_owner in self.db.execute('SELECT domain, existed, prev_owner FROM undo_sns WHERE height=?', (h,)):
                if ex:
                    self.db.execute('UPDATE sns_names SET owner=? WHERE domain=?', (pow_owner, dom))
                else:
                    self.db.execute('DELETE FROM sns_names WHERE domain=?', (dom,))
            for num, ex, pow_owner in self.db.execute('SELECT number_text, existed, prev_owner FROM undo_numbers WHERE height=?', (h,)):
                if ex:
                    self.db.execute('UPDATE number_clubs SET owner=? WHERE number_text=?', (pow_owner, num))
                else:
                    self.db.execute('DELETE FROM number_clubs WHERE number_text=?', (num,))
            for ins_id, ptx, pvout, ppos, pown, pfee in self.db.execute('SELECT id, prev_txid, prev_vout, prev_pos, prev_owner, prev_spent_fee FROM undo_inscriptions WHERE height=?', (h,)):
                self.db.execute(
                    'UPDATE inscriptions SET current_txid=?, current_vout=?, current_pos=?, owner=?, spent_to_fee=? WHERE id=?',
                    (ptx, pvout, ppos, pown, pfee, ins_id),
                )

        for tbl in ('undo_tokens', 'undo_balances', 'undo_sns', 'undo_numbers', 'undo_inscriptions', 'artifact_events', 'whale_alerts', 'txs'):
            self.db.execute(f'DELETE FROM {tbl} WHERE height>?', (fork_height,))
        self.db.execute('DELETE FROM inscriptions WHERE height>?', (fork_height,))
        # Once a live LTC-20 transfer mark is un-spent on rewind, re-mark its inscription as protected
        self.db.execute('DELETE FROM ltc20_marks WHERE created_height>?', (fork_height,))
        for (mid,) in self.db.execute('SELECT id FROM ltc20_marks WHERE spent_height>?', (fork_height,)):
            self.db.execute('UPDATE inscriptions SET is_protected=1 WHERE id=?', (mid,))
        self.db.execute('UPDATE ltc20_marks SET spent_height=NULL WHERE spent_height>?', (fork_height,))
        self.db.execute('DELETE FROM utxos WHERE created_height>?', (fork_height,))
        self.db.execute('UPDATE utxos SET spent_height=NULL WHERE spent_height>?', (fork_height,))
        self.db.execute('DELETE FROM blocks WHERE height>?', (fork_height,))

    def _prune_old(self, tip_height):
        if self.utxo_retention <= 0 or tip_height <= self.utxo_retention:
            return
        cutoff = tip_height - self.utxo_retention
        # Note: only prune spent UTXOs so live UTXO balances remain 100% exact!
        self.db.execute('DELETE FROM utxos WHERE spent_height IS NOT NULL AND spent_height<=?', (cutoff,))
        for tbl in ('undo_tokens', 'undo_balances', 'undo_sns', 'undo_numbers', 'undo_inscriptions'):
            self.db.execute(f'DELETE FROM {tbl} WHERE height<=?', (cutoff,))

    def _ingest_decoded(self, height, fields, txs, *, require_prevouts=True):
        prev_mweb_row = self.db.execute('SELECT mweb_supply_lits, block_digest FROM blocks WHERE height=?', (height - 1,)).fetchone()
        prev_mweb_supply = prev_mweb_row[0] if prev_mweb_row else 0
        prev_digest = prev_mweb_row[1] if prev_mweb_row else ZERO_HASH

        raw_artifacts = artifacts.scan_block_artifacts(txs) if height >= self.ordinal_start_height else []
        artifacts_by_tx = {}
        for item in raw_artifacts:
            artifacts_by_tx.setdefault(item['txid'], []).append(item)

        total_block_out_lits = 0
        mweb_peg_in_lits = 0
        mweb_peg_out_lits = fields['mweb_peg_out_lits']
        mweb_supply_lits = fields['mweb_supply_lits'] if fields['has_hogex'] else prev_mweb_supply
        mweb_net_flow_lits = (mweb_supply_lits - prev_mweb_supply) if fields['has_hogex'] else 0

        for tx_index, tx in enumerate(txs):
            txid = tx['txid_hex']
            values = tx['output_values']
            tx_out_sum = sum(values)
            require(0 <= tx_out_sum <= MAX_LITS, 'tx output sum out of range')
            total_block_out_lits += tx_out_sum

            # 1. Consume inputs, track moving inscriptions & live LTC-20 transfer marks
            input_offsets = []
            prev_scripts = []
            moving_inscriptions = []
            active_ltc20_marks = []
            base = 0
            if not tx['coinbase']:
                for vin, (prev_bytes, prev_vout) in enumerate(tx['inputs']):
                    ukey = (prev_bytes[::-1].hex(), prev_vout)
                    urow = self.db.execute(
                        'SELECT value, script, script_kind FROM utxos WHERE txid=? AND vout=? AND spent_height IS NULL',
                        ukey,
                    ).fetchone()
                    if urow is None:
                        if require_prevouts and not (tx['is_hogex'] and vin == 0):
                            require(False, f'missing prevout {ukey[0]}:{ukey[1]}')
                        input_offsets.append(base)
                        prev_scripts.append(None)
                        continue
                    uval, uscript, ukind = urow
                    if tx['is_hogex'] and vin >= 1:
                        mweb_peg_in_lits += uval
                    input_offsets.append(base)
                    prev_scripts.append(uscript)

                    for ins_id, cpos, akind, alabel, acanon in self.db.execute(
                        'SELECT id, current_pos, artifact_kind, label, is_canonical FROM inscriptions '
                        'WHERE current_txid=? AND current_vout=? AND spent_to_fee=0 ORDER BY current_pos, serial',
                        ukey,
                    ):
                        moving_inscriptions.append((ins_id, base + (cpos or 0), akind, alabel, acanon))

                    for mid, mpos, mtick, mown, mamt in self.db.execute(
                        'SELECT id, pos, ticker, owner, amount_text FROM ltc20_marks '
                        'WHERE txid=? AND vout=? AND spent_height IS NULL ORDER BY pos, id',
                        ukey,
                    ):
                        active_ltc20_marks.append((mid, base + mpos, mtick, mown, mamt))

                    base += uval
                    self.db.execute('UPDATE utxos SET spent_height=? WHERE txid=? AND vout=?', (height, *ukey))
                    self.db.execute('UPDATE ltc20_marks SET spent_height=? WHERE txid=? AND vout=? AND spent_height IS NULL', (height, *ukey))

            # 2. Insert new UTXOs & detect Whale Alerts (>= 1,000 LTC)
            out_addrs = []
            utxo_rows = []
            for vout, (val, spk) in enumerate(zip(values, tx['outputs'])):
                addr, skind = script_to_address(spk, self.network)
                out_addrs.append((addr, skind))
                utxo_rows.append((txid, vout, val, addr, skind, spk, int(tx['coinbase']), height))
                if not tx['coinbase'] and not tx['is_hogex'] and val >= WHALE_THRESHOLD_LITS:
                    self.db.execute(
                        'INSERT INTO whale_alerts (height, block_time, txid, alert_kind, amount_lits, primary_address) VALUES (?,?,?,?,?,?)',
                        (height, fields['time'], txid, 'WHALE_TRANSFER', val, addr),
                    )
            self.db.executemany('INSERT INTO utxos VALUES (?,?,?,?,?,?,?,?,NULL)', utxo_rows)
            fee_lits = max(0, base - tx_out_sum) if (not tx['coinbase'] and not tx['is_hogex']) else 0
            self.db.execute(
                'INSERT INTO txs VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
                (
                    txid, tx['wtxid_hex'], height, tx_index, int(tx['coinbase']), int(tx['is_hogex']),
                    len(tx['inputs']), len(values), base, tx_out_sum, fee_lits, tx['size'],
                ),
            )

            if tx['is_hogex']:
                if mweb_peg_in_lits >= WHALE_THRESHOLD_LITS:
                    self.db.execute(
                        'INSERT INTO whale_alerts (height, block_time, txid, alert_kind, amount_lits, primary_address) VALUES (?,?,?,?,?,?)',
                        (height, fields['time'], txid, 'MWEB_SHIELD_PEGIN', mweb_peg_in_lits, 'MWEB Shielded Pool'),
                    )
                if mweb_peg_out_lits >= WHALE_THRESHOLD_LITS:
                    self.db.execute(
                        'INSERT INTO whale_alerts (height, block_time, txid, alert_kind, amount_lits, primary_address) VALUES (?,?,?,?,?,?)',
                        (height, fields['time'], txid, 'MWEB_UNSHIELD_PEGOUT', mweb_peg_out_lits, out_addrs[1][0] if len(out_addrs) > 1 else 'Transparent'),
                    )

            # 3. Settle spent LTC-20 transfer marks
            for mid, offset, mtick, mown, mamt in active_ltc20_marks:
                loc, vout, _ = _locate_litoshi(values, offset)
                dec = self.db.execute('SELECT decimals FROM ltc20_tokens WHERE ticker=?', (mtick,)).fetchone()[0]
                n = int(mamt)
                pav, ptr = self._get_ltc20_bal(mtick, mown)
                dest = out_addrs[vout][0] if loc == 'output' else mown
                if dest == mown:
                    self._set_ltc20_bal(height, mtick, mown, pav + n, ptr - n)
                    det = 'reservation released to sender'
                else:
                    self._set_ltc20_bal(height, mtick, mown, pav, ptr - n)
                    dav, dtr = self._get_ltc20_bal(mtick, dest)
                    self._set_ltc20_bal(height, mtick, dest, dav + n, dtr)
                    det = 'transfer settled'
                # Once a transfer inscription is spent once, its UTXO no longer carries reserved LTC-20!
                self._undo_inscription_move(height, mid)
                self.db.execute('UPDATE inscriptions SET is_protected=0 WHERE id=?', (mid,))
                self._log_artifact_event(
                    height, txid, mid, 'LTC20', 'transfer_spend', mtick, mown, dest,
                    artifacts.format_units(n, dec), 'accepted', det,
                )

            # 4. Track satpoint movement of existing inscriptions (including canonical SNS domain & Number Club ownership!)
            for ins_id, offset, akind, alabel, acanon in moving_inscriptions:
                self._undo_inscription_move(height, ins_id)
                loc, vout, pos = _locate_litoshi(values, offset)
                if loc == 'fee':
                    self.db.execute(
                        'UPDATE inscriptions SET current_txid=NULL, current_vout=NULL, current_pos=NULL, owner=NULL, spent_to_fee=1 WHERE id=?',
                        (ins_id,),
                    )
                else:
                    new_owner = out_addrs[vout][0]
                    self.db.execute(
                        'UPDATE inscriptions SET current_txid=?, current_vout=?, current_pos=?, owner=? WHERE id=?',
                        (txid, vout, pos, new_owner, ins_id),
                    )
                    if acanon and akind == 'SNS_NAME' and alabel:
                        self._undo_sns(height, alabel)
                        self.db.execute('UPDATE sns_names SET owner=? WHERE domain=?', (new_owner, alabel))
                        self._log_artifact_event(height, txid, ins_id, 'SNS_NAME', 'transfer', alabel, None, new_owner, None, 'accepted', f'transferred {alabel}')
                    elif acanon and akind == 'PURE_NUMBER' and alabel:
                        self._undo_number(height, alabel)
                        self.db.execute('UPDATE number_clubs SET owner=? WHERE number_text=?', (new_owner, alabel))

            # 5. Process newly revealed inscriptions in canonical order
            for env in artifacts_by_tx.get(txid, ()):
                vin = env['input_index']
                if vin < len(prev_scripts) and prev_scripts[vin] is not None:
                    ps = prev_scripts[vin]
                    if len(ps) == 34 and ps[:2] == b'\x51\x20':
                        wire.verify_taproot_commitment(env['script'], env['control'], ps)

                ptr = env.get('pointer')
                sat_off = ptr if (ptr is not None and 0 <= ptr < tx_out_sum) else (input_offsets[vin] if vin < len(input_offsets) else 0)
                loc, vout, pos = _locate_litoshi(values, sat_off)
                owner = out_addrs[vout][0] if loc == 'output' else None
                ins_id = env['inscription_id']
                akind = env['kind']

                # Sub-1K global inscription serial protection applies only on full mainnet ordinal scans
                next_serial = (self.db.execute('SELECT COALESCE(MAX(serial), 0) FROM inscriptions').fetchone()[0]) + 1
                early_og = int(self.ordinal_start_height > 0 and next_serial <= 1_000)

                is_canon = 0
                is_prot = 0
                label = None
                status = 'accepted'
                detail = akind
                ltc20_mark = None

                if akind == 'LTC20':
                    is_canon, is_prot, label, status, detail, ltc20_mark = self._process_ltc20_reveal(
                        height, txid, ins_id, loc, owner, env['text'],
                    )
                elif akind == 'SNS_NAME':
                    dom = env['domain']
                    label = dom
                    if loc == 'fee':
                        status, detail = 'ignored', 'domain landed in fee'
                    elif self.db.execute('SELECT 1 FROM sns_names WHERE domain=?', (dom,)).fetchone() is None:
                        is_canon = 1
                        is_prot = 1  # All canonical First-is-First domains (.ltc/.lite/.lits) are protected!
                        detail = f'canonical first-is-first .{env["tld"]}'
                        self._undo_sns(height, dom)
                        self.db.execute(
                            'INSERT INTO sns_names VALUES (?,?,?,?,?,?,?)',
                            (dom, env['tld'], ins_id, next_serial, height, owner, int(env['is_premium'])),
                        )
                        self._log_artifact_event(height, txid, ins_id, 'SNS_NAME', 'register', dom, owner, None, None, 'accepted', detail)
                    else:
                        is_canon = 0
                        is_prot = 0  # Duplicate domain -> eligible for Dust LTC Reclamation!
                        status = 'duplicate'
                        detail = f'duplicate domain ({dom} already registered)'
                        self._log_artifact_event(height, txid, ins_id, 'SNS_NAME', 'register', dom, owner, None, None, 'duplicate', detail)
                elif akind == 'PURE_NUMBER':
                    num_t = env['number_text']
                    label = num_t
                    if loc == 'fee':
                        status, detail = 'ignored', 'number landed in fee'
                    elif self.db.execute('SELECT 1 FROM number_clubs WHERE number_text=?', (num_t,)).fetchone() is None:
                        is_canon = 1
                        # Protect 1D-4D numbers, special patterns (12345, 123456, 88888, palindromes), and sub-10k OG serials
                        is_prot = int(bool(env['is_premium']) or bool(early_og))
                        detail = f'canonical {env["club"]} ({env["pattern"]})'
                        self._undo_number(height, num_t)
                        self.db.execute(
                            'INSERT INTO number_clubs VALUES (?,?,?,?,?,?,?,?,?)',
                            (num_t, env['digits'], env['club'], env['pattern'], int(env['is_premium']), ins_id, next_serial, height, owner),
                        )
                        self._log_artifact_event(height, txid, ins_id, 'PURE_NUMBER', 'inscribe', num_t, owner, None, env['club'], 'accepted', detail)
                    else:
                        is_canon = 0
                        is_prot = 0  # Duplicate pure number -> eligible for Dust LTC Reclamation!
                        status = 'duplicate'
                        detail = f'duplicate number ({num_t} already inscribed)'
                        self._log_artifact_event(height, txid, ins_id, 'PURE_NUMBER', 'inscribe', num_t, owner, None, env['club'], 'duplicate', detail)
                elif akind == 'MEDIA_NFT':
                    is_canon = 1
                    is_prot = 1
                    label = env.get('mime', 'media')
                    detail = f'media inscription ({label})'
                else:
                    is_canon = int(akind != 'MALFORMED')
                    is_prot = early_og if is_canon else 0
                    label = env.get('protocol') or env.get('mime') or akind.lower()
                    if akind == 'MALFORMED':
                        status = 'ignored'
                        detail = env.get('reason', 'malformed')

                self.db.execute(
                    'INSERT INTO inscriptions (id, height, txid, vout, pos, current_txid, current_vout, current_pos, owner, '
                    'artifact_kind, label, is_canonical, is_protected, status, detail, spent_to_fee) '
                    'VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                    (
                        ins_id, height, txid, vout, pos,
                        txid if loc == 'output' else None,
                        vout if loc == 'output' else None,
                        pos if loc == 'output' else None,
                        owner, akind, label, is_canon, is_prot, status, detail, int(loc == 'fee'),
                    ),
                )
                if ltc20_mark is not None and loc == 'output':
                    rtick, rown, ramt = ltc20_mark
                    self.db.execute(
                        'INSERT INTO ltc20_marks VALUES (?,?,?,?,?,?,?,?,NULL)',
                        (ins_id, txid, vout, pos, rtick, rown, ramt, height),
                    )

        block_digest = _digest([
            prev_digest, height, fields['hash'], fields['tx_count'],
            mweb_supply_lits, mweb_net_flow_lits, len(raw_artifacts),
        ])
        self.db.execute(
            'INSERT INTO blocks VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
            (
                height, fields['hash'], fields['previousblockhash'], fields['time'],
                fields['tx_count'], fields['raw_bytes'], total_block_out_lits,
                fields['mweb_status'], fields['mweb_header_hash'],
                mweb_supply_lits, mweb_net_flow_lits, mweb_peg_in_lits, mweb_peg_out_lits,
                len(raw_artifacts), block_digest,
            ),
        )
        return block_digest

    def ingest_raw_block(self, raw, *, height=None, parent=None, allow_omitted_mweb=False, verify_pow=False, require_prevouts=True):
        cur_h, cur_hash, _ = self.tip()
        h = cur_h + 1 if height is None else height
        p = cur_hash if parent is None else parent
        fields, txs = wire.decode_block(raw, height=h, parent=p, allow_omitted_mweb=allow_omitted_mweb, verify_pow=verify_pow)
        with self.write_tx():
            bd = self._ingest_decoded(h, fields, txs, require_prevouts=require_prevouts)
            self._prune_old(h)
        return {'height': h, 'hash': fields['hash'], 'mweb_supply_lits': fields['mweb_supply_lits'], 'block_digest': bd}

    def sync(self, rpc_source, *, batch=512, max_rollback=MAX_ROLLBACK):
        st = rpc_source.status()
        require(st.get('chain') == self.network and st.get('pruned') is False, 'wrong network or pruned node')
        anchor_h = st['blocks']
        with self.write_tx():
            cur_h, _, _ = self.tip()
            fork = min(cur_h, anchor_h)
            while fork > 0:
                require(cur_h - fork <= max_rollback, 'reorg exceeds max_rollback')
                known = self.db.execute('SELECT hash FROM blocks WHERE height=?', (fork,)).fetchone()
                if rpc_source.get('getblockhash', [fork]) == known[0]:
                    break
                fork -= 1
            if cur_h != fork:
                self.rewind(fork)
            target = min(anchor_h, fork + batch)
            _, parent, _ = self.tip()
            for h in range(fork + 1, target + 1):
                bh = rpc_source.get('getblockhash', [h])
                raw = bytes.fromhex(rpc_source.get('getblock', [bh, 0]))
                fields, txs = wire.decode_block(raw, height=h, parent=parent)
                self._ingest_decoded(h, fields, txs, require_prevouts=True)
                parent = bh
            if target > fork:
                self._prune_old(target)
        return {'height': target, 'hash': parent, 'caught_up': target == anchor_h}

    # --- High-Level Portal Read Queries ---

    def network_overview(self):
        h, bh, btime = self.tip()
        blk_n, tx_n, art_n = self.db.execute(
            'SELECT COUNT(*), COALESCE(SUM(tx_count),0), COALESCE(SUM(artifacts_count),0) FROM blocks'
        ).fetchone()
        mweb_row = self.db.execute(
            'SELECT mweb_supply_lits, mweb_net_flow_lits, mweb_status FROM blocks WHERE height=?',
            (h,),
        ).fetchone()
        mweb_supply = mweb_row[0] if mweb_row else 0
        tokens_n = self.db.execute('SELECT COUNT(*) FROM ltc20_tokens').fetchone()[0]
        sns_n = self.db.execute('SELECT COUNT(*) FROM sns_names').fetchone()[0]
        nums_n = self.db.execute('SELECT COUNT(*) FROM number_clubs').fetchone()[0]
        whales_n = self.db.execute('SELECT COUNT(*) FROM whale_alerts').fetchone()[0]
        recent_blocks = [
            {
                'height': r[0], 'hash': r[1], 'time': r[2], 'tx_count': r[3],
                'total_out_ltc': format_ltc(r[4]), 'mweb_status': r[5],
                'mweb_supply_ltc': format_ltc(r[6]), 'mweb_net_flow_ltc': format_ltc(r[7]),
                'artifacts_count': r[8],
            }
            for r in self.db.execute(
                'SELECT height, hash, block_time, tx_count, total_out_lits, mweb_status, mweb_supply_lits, mweb_net_flow_lits, artifacts_count '
                'FROM blocks ORDER BY height DESC LIMIT 12'
            )
        ]
        recent_whales = [
            {
                'height': r[0], 'time': r[1], 'txid': r[2], 'kind': r[3],
                'amount_ltc': format_ltc(r[4]), 'address': r[5],
            }
            for r in self.db.execute(
                'SELECT height, block_time, txid, alert_kind, amount_lits, primary_address FROM whale_alerts ORDER BY seq DESC LIMIT 10'
            )
        ]
        return {
            'network': self.network,
            'profile': self.profile,
            'tip': {'height': h, 'hash': bh, 'time': btime},
            'indexed_blocks': blk_n,
            'verified_transactions': tx_n,
            'mweb_locked_ltc': format_ltc(mweb_supply),
            'mweb_locked_lits': mweb_supply,
            'mweb_status': mweb_row[2] if mweb_row else 'NONE',
            'counts': {
                'inscriptions': art_n,
                'ltc20_tokens': tokens_n,
                'sns_domains': sns_n,
                'number_clubs': nums_n,
                'whale_alerts': whales_n,
            },
            'recent_blocks': recent_blocks,
            'recent_whales': recent_whales,
        }

    def mweb_analytics(self, limit=30):
        h, _, _ = self.tip()
        cur = self.db.execute(
            'SELECT mweb_supply_lits, mweb_header_hash, mweb_status FROM blocks WHERE height=?',
            (h,),
        ).fetchone()
        supply_lits = cur[0] if cur else 0
        total_pegin, total_pegout, mweb_blocks = self.db.execute(
            "SELECT COALESCE(SUM(mweb_peg_in_lits),0), COALESCE(SUM(mweb_peg_out_lits),0), "
            "COUNT(*) FROM blocks WHERE mweb_status!='NONE'"
        ).fetchone()
        series = [
            {
                'height': r[0],
                'time': r[1],
                'supply_ltc': format_ltc(r[2]),
                'supply_lits': r[2],
                'net_flow_ltc': format_ltc(r[3]),
                'peg_in_ltc': format_ltc(r[4]),
                'peg_out_ltc': format_ltc(r[5]),
                'mweb_header_hash': r[6],
                'status': r[7],
            }
            for r in self.db.execute(
                'SELECT height, block_time, mweb_supply_lits, mweb_net_flow_lits, mweb_peg_in_lits, mweb_peg_out_lits, mweb_header_hash, mweb_status '
                'FROM blocks ORDER BY height DESC LIMIT ?',
                (limit,),
            )
        ]
        return {
            'current_height': h,
            'current_shielded_ltc': format_ltc(supply_lits),
            'current_shielded_lits': supply_lits,
            'current_mweb_header_hash': cur[1] if cur else None,
            'mweb_blocks_indexed': mweb_blocks,
            'cumulative_peg_in_ltc': format_ltc(total_pegin),
            'cumulative_peg_out_ltc': format_ltc(total_pegout),
            'history': list(reversed(series)),
        }

    def resolve_name(self, domain_query):
        dom = (domain_query or '').strip().lower()
        row = self.db.execute(
            'SELECT domain, tld, inscription_id, serial, registered_height, owner, is_premium FROM sns_names WHERE domain=?',
            (dom,),
        ).fetchone()
        if row is None:
            return None
        dups = self.db.execute(
            "SELECT COUNT(*) FROM inscriptions WHERE artifact_kind='SNS_NAME' AND label=? AND is_canonical=0",
            (dom,),
        ).fetchone()[0]
        return {
            'domain': row[0],
            'tld': row[1],
            'inscription_id': row[2],
            'serial': row[3],
            'registered_height': row[4],
            'owner': row[5],
            'is_premium': bool(row[6]),
            'invalid_duplicates_blocked': dups,
        }

    def address_profile(self, query):
        """Universal address profile (accepts L/M/3/ltc1 OR .ltc/.lite/.lits domain!)."""
        resolved_domain = None
        q = (query or '').strip()
        if '.' in q and any(q.lower().endswith('.' + t) for t in artifacts.SUPPORTED_SNS_TLDS):
            info = self.resolve_name(q)
            if info is None:
                raise ValueError(f'domain {q} is not registered')
            resolved_domain = info
            owner = info['owner']
        else:
            owner = canonical_address(q, self.network)

        h, bh, _ = self.tip()
        # 1. Analyze every live UTXO for Safe Spend vs Protected Artifacts vs Reclaimable Dust LTC!
        live_utxos = self.db.execute(
            'SELECT txid, vout, value, created_height FROM utxos WHERE address=? AND spent_height IS NULL ORDER BY value DESC',
            (owner,),
        ).fetchall()
        first_seen = self.db.execute('SELECT MIN(created_height) FROM utxos WHERE address=?', (owner,)).fetchone()[0]

        total_lits = 0
        plain_spendable_lits = 0
        protected_lits = 0
        reclaimable_dust_lits = 0
        plain_count = 0
        protected_count = 0
        reclaimable_count = 0
        utxo_breakdown = []

        for txid, vout, val, ch in live_utxos:
            total_lits += val
            attached = self.db.execute(
                'SELECT id, serial, artifact_kind, label, is_canonical, is_protected, status, detail '
                'FROM inscriptions WHERE current_txid=? AND current_vout=? AND spent_to_fee=0',
                (txid, vout),
            ).fetchall()
            if not attached:
                safety = 'PLAIN_SPENDABLE'
                plain_spendable_lits += val
                plain_count += 1
            elif any(r[5] == 1 for r in attached):
                safety = 'PROTECTED_ASSET'
                protected_lits += val
                protected_count += 1
            else:
                safety = 'RECLAIMABLE_DUST'
                reclaimable_dust_lits += val
                reclaimable_count += 1

            utxo_breakdown.append({
                'outpoint': f'{txid}:{vout}',
                'value_ltc': format_ltc(val),
                'value_lits': val,
                'created_height': ch,
                'safety': safety,
                'inscriptions': [
                    {
                        'id': r[0], 'serial': r[1], 'kind': r[2], 'label': r[3],
                        'canonical': bool(r[4]), 'protected': bool(r[5]), 'status': r[6], 'detail': r[7],
                    }
                    for r in attached
                ],
            })

        # 2. LTC-20 Balances
        ltc20 = [
            {
                'ticker': t,
                'available': artifacts.format_units(int(av), dec),
                'transferable': artifacts.format_units(int(tr), dec),
                'total': artifacts.format_units(int(av) + int(tr), dec),
            }
            for t, av, tr, dec in self.db.execute(
                'SELECT b.ticker, b.available_text, b.transferable_text, tk.decimals '
                'FROM ltc20_balances b JOIN ltc20_tokens tk ON tk.ticker=b.ticker WHERE b.owner=? ORDER BY b.ticker',
                (owner,),
            )
        ]

        # 3. Canonical SNS Domains (.ltc / .lite / .lits) owned
        domains = [
            {'domain': r[0], 'tld': r[1], 'serial': r[2], 'height': r[3], 'premium': bool(r[4]), 'inscription_id': r[5]}
            for r in self.db.execute(
                'SELECT domain, tld, serial, registered_height, is_premium, inscription_id FROM sns_names WHERE owner=? ORDER BY serial ASC',
                (owner,),
            )
        ]

        # 4. Canonical Pure-Number Clubs owned
        numbers = [
            {'number': r[0], 'club': r[1], 'pattern': r[2], 'premium': bool(r[3]), 'serial': r[4], 'inscription_id': r[5]}
            for r in self.db.execute(
                'SELECT number_text, club, pattern, is_premium, serial, inscription_id FROM number_clubs WHERE owner=? ORDER BY digits ASC, number_text ASC',
                (owner,),
            )
        ]

        # 5. Recent Artifact Events
        events = [
            {
                'height': r[0], 'txid': r[1], 'inscription_id': r[2], 'category': r[3],
                'action': r[4], 'symbol': r[5], 'status': r[6], 'detail': r[7],
            }
            for r in self.db.execute(
                'SELECT height, txid, inscription_id, category, action, symbol, status, detail '
                'FROM artifact_events WHERE actor=? OR recipient=? ORDER BY seq DESC LIMIT 30',
                (owner, owner),
            )
        ]

        return {
            'queried': query,
            'resolved_domain': resolved_domain,
            'address': owner,
            'network': self.network,
            'tip': {'height': h, 'hash': bh},
            'is_og_address': first_seen is not None and (first_seen <= 2_600_000 if self.network == 'main' else True),
            'first_seen_height': first_seen,
            'native_ltc': {
                'total_ltc': format_ltc(total_lits),
                'total_lits': total_lits,
                'utxo_count': len(live_utxos),
                'plain_spendable_ltc': format_ltc(plain_spendable_lits),
                'plain_utxo_count': plain_count,
                'protected_asset_ltc': format_ltc(protected_lits),
                'protected_utxo_count': protected_count,
                'reclaimable_dust_ltc': format_ltc(reclaimable_dust_lits),
                'reclaimable_dust_lits': reclaimable_dust_lits,
                'reclaimable_utxo_count': reclaimable_count,
            },
            'artifacts': {
                'ltc20_balances': ltc20,
                'canonical_domains': domains,
                'canonical_numbers': numbers,
                'recent_events': events,
            },
            'utxos': utxo_breakdown[:100],
        }

    def artifacts_directory(self):
        tokens = [
            {
                'ticker': r[0],
                'decimals': r[1],
                'maximum': artifacts.format_units(int(r[2]), r[1]),
                'limit': artifacts.format_units(int(r[3]), r[1]),
                'minted': artifacts.format_units(int(r[4]), r[1]),
                'holders': self.db.execute('SELECT COUNT(*) FROM ltc20_balances WHERE ticker=?', (r[0],)).fetchone()[0],
                'deploy_height': r[5],
            }
            for r in self.db.execute(
                'SELECT ticker, decimals, maximum_text, mint_limit_text, minted_text, deploy_height FROM ltc20_tokens ORDER BY deploy_height ASC'
            )
        ]
        domains = [
            {'domain': r[0], 'tld': r[1], 'serial': r[2], 'height': r[3], 'owner': r[4], 'premium': bool(r[5])}
            for r in self.db.execute(
                'SELECT domain, tld, serial, registered_height, owner, is_premium FROM sns_names ORDER BY serial ASC LIMIT 50'
            )
        ]
        numbers = [
            {'number': r[0], 'club': r[1], 'pattern': r[2], 'premium': bool(r[3]), 'serial': r[4], 'owner': r[5]}
            for r in self.db.execute(
                'SELECT number_text, club, pattern, is_premium, serial, owner FROM number_clubs ORDER BY serial ASC LIMIT 50'
            )
        ]
        return {'ltc20_tokens': tokens, 'sns_domains': domains, 'number_clubs': numbers}

    def block_detail(self, query):
        q = str(query).strip().lower()
        if q.isdigit():
            row = self.db.execute('SELECT * FROM blocks WHERE height=?', (int(q),)).fetchone()
        else:
            row = self.db.execute('SELECT * FROM blocks WHERE hash=?', (q,)).fetchone()
        if row is None:
            return None
        h = row[0]
        tx_rows = [
            {
                'txid': t[0], 'wtxid': t[1], 'tx_index': t[2], 'is_coinbase': bool(t[3]), 'is_hogex': bool(t[4]),
                'vin_count': t[5], 'vout_count': t[6], 'in_ltc': format_ltc(t[7]), 'out_ltc': format_ltc(t[8]),
                'fee_ltc': format_ltc(t[9]), 'fee_lits': t[9], 'size_bytes': t[10],
            }
            for t in self.db.execute(
                'SELECT txid, wtxid, tx_index, is_coinbase, is_hogex, vin_count, vout_count, in_lits, out_lits, fee_lits, size_bytes '
                'FROM txs WHERE height=? ORDER BY tx_index ASC',
                (h,),
            )
        ]
        ins_rows = [
            {'id': i[0], 'serial': i[1], 'kind': i[2], 'label': i[3], 'owner': i[4], 'status': i[5], 'detail': i[6]}
            for i in self.db.execute(
                'SELECT id, serial, artifact_kind, label, owner, status, detail FROM inscriptions WHERE height=? ORDER BY serial ASC',
                (h,),
            )
        ]
        return {
            'height': row[0],
            'hash': row[1],
            'parent': row[2],
            'time': row[3],
            'tx_count': row[4],
            'raw_bytes': row[5],
            'total_out_ltc': format_ltc(row[6]),
            'mweb_status': row[7],
            'mweb_header_hash': row[8],
            'mweb_supply_ltc': format_ltc(row[9]),
            'mweb_net_flow_ltc': format_ltc(row[10]),
            'mweb_peg_in_ltc': format_ltc(row[11]),
            'mweb_peg_out_ltc': format_ltc(row[12]),
            'artifacts_count': row[13],
            'block_digest': row[14],
            'transactions': tx_rows,
            'inscriptions': ins_rows,
        }

    def tx_detail(self, txid_query):
        tid = str(txid_query).strip().lower()
        row = self.db.execute(
            'SELECT txid, wtxid, height, tx_index, is_coinbase, is_hogex, vin_count, vout_count, in_lits, out_lits, fee_lits, size_bytes '
            'FROM txs WHERE txid=?',
            (tid,),
        ).fetchone()
        if row is None:
            return None
        outputs = [
            {
                'vout': r[0], 'value_ltc': format_ltc(r[1]), 'value_lits': r[1],
                'address': r[2], 'script_kind': r[3], 'spent_height': r[4],
            }
            for r in self.db.execute(
                'SELECT vout, value, address, script_kind, spent_height FROM utxos WHERE txid=? ORDER BY vout ASC',
                (tid,),
            )
        ]
        ins = [
            {'id': r[0], 'serial': r[1], 'kind': r[2], 'label': r[3], 'owner': r[4], 'canonical': bool(r[5]), 'protected': bool(r[6]), 'status': r[7], 'detail': r[8]}
            for r in self.db.execute(
                'SELECT id, serial, artifact_kind, label, owner, is_canonical, is_protected, status, detail FROM inscriptions WHERE txid=? ORDER BY serial ASC',
                (tid,),
            )
        ]
        return {
            'txid': row[0],
            'wtxid': row[1],
            'height': row[2],
            'tx_index': row[3],
            'is_coinbase': bool(row[4]),
            'is_hogex': bool(row[5]),
            'vin_count': row[6],
            'vout_count': row[7],
            'in_ltc': format_ltc(row[8]),
            'out_ltc': format_ltc(row[9]),
            'fee_ltc': format_ltc(row[10]),
            'fee_lits': row[10],
            'size_bytes': row[11],
            'outputs': outputs,
            'inscriptions': ins,
        }

    def check_artifact_availability(self, query):
        """Instant First-is-First authenticity & availability checker for .ltc/.lite/.lits domains & 1D-6D numbers."""
        q = str(query or '').strip().lower()
        m_sns = artifacts.SNS_NAME_RE.fullmatch(q)
        if m_sns:
            label, tld = m_sns.group(1), m_sns.group(2)
            existing = self.resolve_name(q)
            return {
                'type': 'SNS_NAME',
                'query': q,
                'tld': tld,
                'is_premium': len(label) <= 4,
                'available': existing is None,
                'record': existing,
            }
        if artifacts.PURE_NUMBER_RE.fullmatch(q):
            club, pattern, is_prem = artifacts.classify_number_pattern(q)
            row = self.db.execute(
                'SELECT number_text, club, pattern, is_premium, inscription_id, serial, registered_height, owner FROM number_clubs WHERE number_text=?',
                (q,),
            ).fetchone()
            dups = self.db.execute(
                "SELECT COUNT(*) FROM inscriptions WHERE artifact_kind='PURE_NUMBER' AND label=? AND is_canonical=0",
                (q,),
            ).fetchone()[0]
            return {
                'type': 'PURE_NUMBER',
                'query': q,
                'club': club,
                'pattern': pattern,
                'is_premium': is_prem,
                'available': row is None,
                'record': None if row is None else {
                    'number': row[0], 'club': row[1], 'pattern': row[2], 'is_premium': bool(row[3]),
                    'inscription_id': row[4], 'serial': row[5], 'registered_height': row[6],
                    'owner': row[7], 'invalid_duplicates_blocked': dups,
                },
            }
        raise ValueError('Enter a valid .ltc / .lite / .lits domain or a 1–6 digit pure number')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--db', type=Path, required=True)
    p.add_argument('--network', choices=tuple(GENESIS), default='main')
    p.add_argument('--profile', choices=artifacts.PROFILES, default='ord_metaprotocols')
    p.add_argument('--url', required=True)
    p.add_argument('--cookie', type=Path, required=True)
    p.add_argument('--ordinal-start-height', type=int, default=None)
    p.add_argument('--batch', type=int, default=512)
    p.add_argument('--follow', action='store_true')
    a = p.parse_args()
    ord_h = a.ordinal_start_height if a.ordinal_start_height is not None else (ORDINAL_START_HEIGHT_MAIN if a.network == 'main' else 0)
    rpc = ReadOnlyCoreRPC(a.url, a.cookie)
    with LitesightIndex(a.db, network=a.network, profile=a.profile, ordinal_start_height=ord_h) as idx:
        while True:
            res = idx.sync(rpc, batch=a.batch)
            print(json.dumps(res), flush=True)
            if res['caught_up'] and not a.follow:
                break
            if res['caught_up']:
                time.sleep(5)


if __name__ == '__main__':
    main()
