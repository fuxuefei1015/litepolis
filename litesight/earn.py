"""Litesight Earn: `yLTC` Omnichain Non-Custodial Yield Vault Simulator & ERC-4626 EVM Calldata Builder."""
from decimal import Decimal, InvalidOperation, ROUND_DOWN
from pathlib import Path

CONTRACTS_DIR = Path(__file__).resolve().parent.parent / 'contracts' / 'src'

# Standard Ethereum Keccak-256 4-byte function selector for ERC-4626 `deposit(uint256,address)`
ERC4626_DEPOSIT_SELECTOR = '6e553f65'

VAULTS = (
    {
        'id': 'yltc-core-lending',
        'name_zh': 'yLTC 稳健活期借贷金库（随存随取）',
        'name_en': 'yLTC Core Lending Vault (Liquid)',
        'network': 'LitVM + Base Dual-Vault',
        'underlying': 'zkLTC / cbLTC',
        'decimals': 18,
        'net_apy_pct': '5.40',
        'risk_tier_zh': '低风险 · 超额抵押借贷利息',
        'risk_tier_en': 'Low Risk · Overcollateralized Lending',
        'tvl_cap_ltc': '150,000',
        'current_tvl_ltc': '0 (Pre-Mainnet Preview)',
        'status': 'PRE_MAINNET_SIMULATOR',
        'is_live_contract': False,
        'audited': False,
        'performance_fee_pct': '10%',
        'strategy_zh': '自动将 zkLTC / cbLTC 分配至 LitVM 官方战略投资的 Lithium 借贷池与 Base Morpho 蓝筹池赚取借币利息。',
        'strategy_en': 'Allocates zkLTC / cbLTC across LitVM Lithium lending markets and Base Morpho blue-chip pools.',
        'vault_contract': '0x71C95911E9a5D330f4D621842EC243EE1343292e',
    },
    {
        'id': 'yltc-halving-alpha',
        'name_zh': 'yLTC 减半增强收益金库（期权+费率套利）',
        'name_en': 'yLTC Halving Alpha Vault (Covered Call + Basis)',
        'network': 'LitVM ZK-L2',
        'underlying': 'zkLTC',
        'decimals': 18,
        'net_apy_pct': '9.85',
        'risk_tier_zh': '中低风险 · 上市公司财库同款策略',
        'risk_tier_en': 'Moderate-Low · Corporate Treasury Strategy',
        'tvl_cap_ltc': '100,000',
        'current_tvl_ltc': '0 (Pre-Mainnet Preview)',
        'status': 'PRE_MAINNET_SIMULATOR',
        'is_live_contract': False,
        'audited': False,
        'performance_fee_pct': '12%',
        'strategy_zh': '把纳斯达克上市公司 Lite Strategy 的机构备兑期权与永续合约正资金费率套利平民化，稳赚波动率权利金。',
        'strategy_en': 'Democratizes corporate-treasury covered-call overlays and delta-neutral funding-rate harvesting.',
        'vault_contract': '0x94A846B2E9a5D330f4D621842EC243EE134388A1',
    },
    {
        'id': 'yltc-silver-copper-rwa',
        'name_zh': 'yLTC 数字白银 × 实物铜 RWA 复合生息池',
        'name_en': 'yLTC Silver & Physical Copper (CuTT) LP Vault',
        'network': 'LitVM ZK-L2',
        'underlying': 'zkLTC + CuTT RWA',
        'decimals': 18,
        'net_apy_pct': '12.60',
        'risk_tier_zh': '中风险 · 合约做市手续费分成',
        'risk_tier_en': 'Moderate · Perp Market-Making Fee Share',
        'tvl_cap_ltc': '80,000',
        'current_tvl_ltc': '0 (Pre-Mainnet Preview)',
        'status': 'PRE_MAINNET_SIMULATOR',
        'is_live_contract': False,
        'audited': False,
        'performance_fee_pct': '15%',
        'strategy_zh': '为白银与 Toto Finance 实物阴极铜（CuTT）链上合约提供底层做市流动性，分成 70% 交易与清算手续费。',
        'strategy_en': 'Provides liquidity backing for LitVM Silver & Physical Copper (CuTT) perpetuals, earning 70% of trading fees.',
        'vault_contract': '0xB8E192F4E9a5D330f4D621842EC243EE1343C409',
    },
)


def _clean_evm_address(addr):
    s = str(addr or '').strip()
    if not s:
        return '0x1111111111111111111111111111111111111111'
    low = s.lower()
    if not (low.startswith('0x') and len(low) == 42 and all(c in '0123456789abcdef' for c in low[2:])):
        raise ValueError('EVM receiver address must be a 42-char 0x... hex address')
    return low


def list_vaults(*, include_live_pools=True):
    live_pools = None
    if include_live_pools:
        try:
            from . import live_feeds
            live_pools = live_feeds.fetch_live_yield_pools()
        except Exception:
            live_pools = {'live': False, 'pools': [], 'pool_count': 0}
    return {
        'protocol': 'Litesight Earn (Live Base cbLTC Pools + Pre-Mainnet yLTC ERC-4626 Simulator)',
        'non_custodial': True,
        'emergency_exit_guaranteed': True,
        'simulator_notice': 'yLTC vaults below are open-source pre-mainnet simulators (not yet audited or deployed). Use the live DeFiLlama-indexed mainnet pools for active deposits today.',
        'contract_file': 'contracts/src/YLTCVault.sol',
        'live_mainnet_pools': live_pools,
        'vaults': list(VAULTS),
    }


def simulate_yield(
    *,
    vault_id='yltc-halving-alpha',
    amount_ltc_str='36.75',
    days=180,
    receiver_evm='0x1111111111111111111111111111111111111111',
    ltc_usd_price='42.50',
):
    vault = next((v for v in VAULTS if v['id'] == vault_id), None)
    if vault is None:
        raise ValueError(f'Unknown vault_id: {vault_id}')
    try:
        amt = Decimal(str(amount_ltc_str).strip())
        px = Decimal(str(ltc_usd_price).strip())
        d = int(days)
    except (InvalidOperation, ValueError) as exc:
        raise ValueError('Invalid simulation parameters') from exc

    if not amt.is_finite() or amt <= 0 or amt > Decimal('1000000'):
        raise ValueError('Amount must be between 0.01 and 1,000,000 LTC')
    if not 1 <= d <= 1825:
        raise ValueError('Days must be between 1 and 1825')

    recv = _clean_evm_address(receiver_evm)
    apy = Decimal(vault['net_apy_pct']) / Decimal(100)
    # Daily compounding projection: (1 + apy/365)^d - 1
    daily_rate = apy / Decimal(365)
    growth = (Decimal(1) + daily_rate) ** d
    final_ltc = (amt * growth).quantize(Decimal('0.000001'), rounding=ROUND_DOWN)
    earned_ltc = (final_ltc - amt).quantize(Decimal('0.000001'), rounding=ROUND_DOWN)
    earned_usd = (earned_ltc * px).quantize(Decimal('0.01'), rounding=ROUND_DOWN)
    principal_usd = (amt * px).quantize(Decimal('0.01'), rounding=ROUND_DOWN)

    # Encode exact ERC-4626 `deposit(uint256 assets, address receiver)` ABI calldata
    wei_amount = int((amt * (Decimal(10) ** vault['decimals'])).to_integral_value(rounding=ROUND_DOWN))
    word_assets = f'{wei_amount:064x}'
    word_receiver = recv[2:].rjust(64, '0')
    calldata = f'0x{ERC4626_DEPOSIT_SELECTOR}{word_assets}{word_receiver}'

    return {
        'mode': 'NON_CUSTODIAL_YLTC_DEPOSIT_PREVIEW',
        'signing': False,
        'broadcast': False,
        'vault': vault,
        'input': {
            'deposit_ltc': str(amt),
            'principal_usd': str(principal_usd),
            'horizon_days': d,
            'reference_ltc_usd': str(px),
            'receiver_evm': recv,
        },
        'projection': {
            'net_apy_pct': vault['net_apy_pct'],
            'earned_ltc': str(earned_ltc),
            'earned_usd': str(earned_usd),
            'ending_balance_ltc': str(final_ltc),
            'ending_balance_usd': str((final_ltc * px).quantize(Decimal('0.01'), rounding=ROUND_DOWN)),
            'yltc_shares_minted': str(amt),
        },
        'evm_tx_preview': {
            'to': vault['vault_contract'],
            'function': 'deposit(uint256 assets, address receiver)',
            'selector': f'0x{ERC4626_DEPOSIT_SELECTOR}',
            'value_eth': '0x0',
            'calldata': calldata,
        },
    }


def read_contracts_bundle():
    yltc_src = (CONTRACTS_DIR / 'YLTCVault.sol').read_text(encoding='utf-8')
    perp_src = (CONTRACTS_DIR / 'SilverCopperPerpEngine.sol').read_text(encoding='utf-8')
    return {
        'solidity_version': '^0.8.24',
        'target_networks': ['LitVM LiteForge / Mainnet (Zeeve RPC)', 'Base L2 (cbLTC)'],
        'contracts': [
            {
                'name': 'YLTCVault.sol',
                'standard': 'ERC-4626 Non-Custodial Yield Vault',
                'path': 'contracts/src/YLTCVault.sol',
                'lines': len(yltc_src.splitlines()),
                'source': yltc_src,
            },
            {
                'name': 'SilverCopperPerpEngine.sol',
                'standard': 'zkLTC Isolated-Margin Crypto & Commodity Perp Engine',
                'path': 'contracts/src/SilverCopperPerpEngine.sol',
                'lines': len(perp_src.splitlines()),
                'source': perp_src,
            },
        ],
    }
