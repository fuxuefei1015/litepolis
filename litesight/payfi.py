"""Litesight PayFi: .ltc/.lite Domain Checkout Profiles & Non-Custodial MWEB/LTC -> Clean Stablecoin Router."""
from decimal import Decimal, InvalidOperation, ROUND_DOWN
import hashlib

from . import artifacts
from .config import canonical_address

SETTLE_ASSETS = {
    'USDC_BASE': {'symbol': 'USDC', 'network': 'Base L2', 'decimals': 2},
    'USDC_ARB': {'symbol': 'USDC', 'network': 'Arbitrum One', 'decimals': 2},
    'USDC_TRON': {'symbol': 'USDT/USDC', 'network': 'Tron', 'decimals': 2},
    'ZKLTC_LITVM': {'symbol': 'zkLTC', 'network': 'LitVM ZK-L2', 'decimals': 6},
    'LTC_CLEAN': {'symbol': 'LTC', 'network': 'Litecoin L1 (Clean Transparent)', 'decimals': 6},
}

SOURCE_MODES = ('LTC_MWEB', 'LTC_MAINNET', 'CBLTC_BASE')


def _parse_dec(text, label, *, lo=Decimal('0.0001'), hi=Decimal('1000000')):
    try:
        val = Decimal(str(text).strip())
    except (InvalidOperation, ValueError) as exc:
        raise ValueError(f'Invalid {label}') from exc
    if not val.is_finite() or val < lo or val > hi:
        raise ValueError(f'{label} must be between {lo} and {hi}')
    return val


def build_domain_checkout_profile(index, handle_or_address):
    """Resolve a .ltc / .lite / .lits domain, pure-number club, or address into a Web3 PayFi Checkout Card."""
    q = str(handle_or_address or '').strip()
    if not q:
        raise ValueError('Merchant domain, number, or Litecoin address required')

    handle_type = 'PLAIN_ADDRESS'
    display_handle = q
    tier = 'STANDARD'
    router_fee_bps = 30  # 0.30% standard fee
    serial = None
    registered_height = None

    low = q.lower()
    if '.' in low and any(low.endswith('.' + t) for t in artifacts.SUPPORTED_SNS_TLDS):
        rec = index.resolve_name(low)
        if rec is None:
            raise ValueError(f'Domain {q} is not registered on-chain yet')
        owner = rec['owner']
        display_handle = rec['domain']
        handle_type = 'SNS_DOMAIN'
        serial = rec['serial']
        registered_height = rec['registered_height']
        if rec['is_premium']:
            tier = 'DIAMOND_OG_DOMAIN'
            router_fee_bps = 10  # 0.10% VIP fee (67% discount!)
        else:
            tier = 'VERIFIED_DOMAIN'
            router_fee_bps = 15  # 0.15% fee (50% discount!)
    elif q.lstrip('#').isdigit() and 1 <= len(q.lstrip('#')) <= 6:
        num = q.lstrip('#')
        chk = index.check_artifact_availability(num)
        if chk['available'] or not chk['record']:
            raise ValueError(f'Number #{num} is not inscribed on-chain yet')
        rec = chk['record']
        owner = rec['owner']
        display_handle = f'#{rec["number"]}'
        handle_type = 'NUMBER_CLUB'
        serial = rec['serial']
        registered_height = rec['registered_height']
        tier = 'DIAMOND_OG_NUMBER' if rec['is_premium'] else 'VERIFIED_NUMBER'
        router_fee_bps = 10 if rec['is_premium'] else 18
    else:
        owner = canonical_address(q, index.network)
        # Check if this address already owns a canonical .ltc/.lite domain for automatic VIP upgrade!
        prof = index.address_profile(owner)
        if prof['artifacts']['canonical_domains']:
            top_dom = prof['artifacts']['canonical_domains'][0]
            display_handle = top_dom['domain']
            handle_type = 'AUTO_LINKED_DOMAIN'
            serial = top_dom['serial']
            registered_height = top_dom['height']
            tier = 'DIAMOND_OG_DOMAIN' if top_dom['premium'] else 'VERIFIED_DOMAIN'
            router_fee_bps = 10 if top_dom['premium'] else 15

    discount_pct = round((1 - router_fee_bps / 30) * 100)
    referral_share_pct = 30 if router_fee_bps == 10 else (25 if router_fee_bps <= 18 else 15)
    slug_clean = display_handle.lstrip('#')
    qr_hash = hashlib.sha256(f'litepolis:{display_handle}:{owner}'.encode('utf-8')).digest()
    # Deterministic 9x9 visual QR matrix pattern (1/0) for clean SVG checkout rendering
    qr_bits = [(qr_hash[i % len(qr_hash)] >> (i % 8)) & 1 for i in range(81)]
    return {
        'handle': display_handle,
        'handle_type': handle_type,
        'owner_address': owner,
        'vip_tier': tier,
        'router_fee_bps': router_fee_bps,
        'router_fee_pct': f'{router_fee_bps / 100:.2f}%',
        'fee_discount_pct': discount_pct,
        'referral_rebate_pct': referral_share_pct,
        'canonical_serial': serial,
        'registered_height': registered_height,
        'checkout_url': f'https://litepolis.com/pay/{slug_clean}',
        'referral_url': f'https://litepolis.com/?ref={slug_clean}',
        'payment_uri': f'litecoin:{owner}?label={slug_clean}',
        'qr_matrix_9x9': qr_bits,
        'accepted_payments': ['LTC (Mainnet)', 'LTC (MWEB Privacy Unshield)', 'cbLTC (Base)', 'zkLTC (LitVM)'],
        'settlement_options': list(SETTLE_ASSETS.keys()),
        'non_custodial': True,
    }


def quote_payfi_settlement(
    index,
    *,
    merchant,
    amount_ltc_str,
    source_mode='LTC_MWEB',
    settle_asset='USDC_BASE',
    ltc_usd_price='42.50',
):
    """Quote non-custodial MWEB/LTC -> Clean Merchant USDC / zkLTC cross-chain intent settlement."""
    if source_mode not in SOURCE_MODES:
        raise ValueError(f'Unsupported source_mode (choose from {SOURCE_MODES})')
    if settle_asset not in SETTLE_ASSETS:
        raise ValueError(f'Unsupported settle_asset (choose from {tuple(SETTLE_ASSETS)})')

    amt_ltc = _parse_dec(amount_ltc_str, 'amount_ltc', lo=Decimal('0.05'), hi=Decimal('50000'))
    px_usd = _parse_dec(ltc_usd_price, 'ltc_usd_price', lo=Decimal('1'), hi=Decimal('10000'))
    profile = build_domain_checkout_profile(index, merchant)

    gross_usd = amt_ltc * px_usd
    fee_bps = Decimal(profile['router_fee_bps'])
    router_fee_ltc = (amt_ltc * fee_bps / Decimal(10_000)).quantize(Decimal('0.00000001'), rounding=ROUND_DOWN)

    # Compare 3 real-world non-custodial cross-chain solver rails
    candidates = [
        {
            'provider': 'NEAR Intents Solver Network',
            'spread_bps': Decimal('8'),
            'network_gas_usd': Decimal('0.04'),
            'eta_seconds': 18 if source_mode != 'LTC_MWEB' else 42,
            'mechanism_zh': '链下做市商竞价直兑，零资金池锁仓，自动将透明过渡地址 LTC 兑换为干净稳定币',
            'mechanism_en': 'Intent-based RFQ solver auction delivering clean stablecoins directly to merchant',
        },
        {
            'provider': 'Chainflip JIT AMM',
            'spread_bps': Decimal('12'),
            'network_gas_usd': Decimal('0.09'),
            'eta_seconds': 28 if source_mode != 'LTC_MWEB' else 55,
            'mechanism_zh': '原生跨链即时流动性撮合（Just-In-Time AMM），支持大额原生 LTC 跨链交割',
            'mechanism_en': 'Native cross-chain Just-In-Time liquidity settlement without wrapped bridge risk',
        },
        {
            'provider': 'THORChain SwapKit Router',
            'spread_bps': Decimal('19'),
            'network_gas_usd': Decimal('0.18'),
            'eta_seconds': 45 if source_mode != 'LTC_MWEB' else 75,
            'mechanism_zh': '去中心化原生跨链流动性池，适合无需许可的全链大资金兑换',
            'mechanism_en': 'Decentralized native L1 liquidity pool routing',
        },
    ]

    settle_meta = SETTLE_ASSETS[settle_asset]
    is_ltc_denominated = settle_asset in ('ZKLTC_LITVM', 'LTC_CLEAN')
    routes_out = []
    for c in candidates:
        total_cut_ltc = router_fee_ltc + (amt_ltc * c['spread_bps'] / Decimal(10_000))
        net_ltc_equiv = max(Decimal('0'), amt_ltc - total_cut_ltc - (c['network_gas_usd'] / px_usd))
        if is_ltc_denominated:
            out_amt = net_ltc_equiv.quantize(Decimal('0.000001'), rounding=ROUND_DOWN)
        else:
            out_amt = (net_ltc_equiv * px_usd).quantize(Decimal('0.01'), rounding=ROUND_DOWN)
        routes_out.append({
            'provider': c['provider'],
            'spread_bps': int(c['spread_bps']),
            'network_gas_usd': str(c['network_gas_usd']),
            'eta_seconds': c['eta_seconds'],
            'estimated_receive': str(out_amt),
            'receive_symbol': settle_meta['symbol'],
            'receive_network': settle_meta['network'],
            'mechanism_zh': c['mechanism_zh'],
            'mechanism_en': c['mechanism_en'],
        })

    best = routes_out[0]
    intent_seed = f"{profile['owner_address']}:{amt_ltc}:{source_mode}:{settle_asset}".encode('utf-8')
    intent_id = 'payfi_' + hashlib.sha256(intent_seed).hexdigest()[:20]

    steps_zh = (
        [
            '第一步（本地隐私剥离）：买家在本地自托管钱包（Nexus / Cake）将 MWEB 隐私币转出至一次性本地透明过渡地址（避免交易所直接拒收 MWEB）',
            f'第二步（意图原子闪兑）：{best["provider"]} 监听到过渡地址入账后，在 {best["eta_seconds"]} 秒内将 {best["estimated_receive"]} {best["receive_symbol"]} ({best["receive_network"]}) 直接打入商户收款钱包',
        ]
        if source_mode == 'LTC_MWEB'
        else [
            f'第一步（客户端直付）：买家使用本地钱包向无托管意图路由合约发送 {amt_ltc} LTC',
            f'第二步（毫秒级合规入账）：{best["provider"]} 在 {best["eta_seconds"]} 秒内自动结算 {best["estimated_receive"]} {best["receive_symbol"]} 至 {profile["handle"]}',
        ]
    )
    steps_en = (
        [
            'Step 1 (Local Unshield): Payer wallet unshields MWEB LTC to a fresh client-owned ephemeral L1 address (bypassing CEX MWEB blocks)',
            f'Step 2 (Atomic Intent Swap): {best["provider"]} settles {best["estimated_receive"]} {best["receive_symbol"]} ({best["receive_network"]}) to merchant in ~{best["eta_seconds"]}s',
        ]
        if source_mode == 'LTC_MWEB'
        else [
            f'Step 1 (Non-Custodial Pay): Payer wallet sends {amt_ltc} LTC to the intent settlement order',
            f'Step 2 (Instant Settlement): {best["provider"]} delivers {best["estimated_receive"]} {best["receive_symbol"]} to {profile["handle"]} in ~{best["eta_seconds"]}s',
        ]
    )

    return {
        'mode': 'NON_CUSTODIAL_PAYFI_QUOTE',
        'signing': False,
        'custody': False,
        'merchant_profile': profile,
        'input': {
            'source_mode': source_mode,
            'amount_ltc': str(amt_ltc),
            'reference_ltc_usd': str(px_usd),
            'gross_usd': str(gross_usd.quantize(Decimal('0.01'), rounding=ROUND_DOWN)),
            'router_fee_ltc': str(router_fee_ltc),
            'router_fee_pct': profile['router_fee_pct'],
        },
        'best_route': best,
        'all_routes': routes_out,
        'execution_steps_zh': steps_zh,
        'execution_steps_en': steps_en,
        'x402_payment_intent': {
            'protocol': 'HTTP-x402-PayFi/1.0',
            'intent_id': intent_id,
            'pay_to_handle': profile['handle'],
            'merchant_l1_anchor': profile['owner_address'],
            'pay_amount_ltc': str(amt_ltc),
            'settle_asset': settle_asset,
            'min_receive': best['estimated_receive'],
            'solver': best['provider'],
        },
    }
