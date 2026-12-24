"""Litepolis Viral User-Acquisition & Ecosystem Distribution Engine:
1. Old-Wallet Trapped LTC Recovery Viral Share Cards
2. Automated X/Twitter Whale & MWEB Shield Broadcast Generator
3. .ltc / .lite Domain Holder Referral Commission Simulator
4. Third-Party Wallet 'Burn-Shield' Partner Widget Spec
"""
from decimal import Decimal, InvalidOperation, ROUND_DOWN

from . import macro, payfi


def build_recovery_share_card(index, query, *, ltc_usd_price='42.50'):
    """Generate a shareable viral recovery report card for old-wallet LTC dust reclamation."""
    prof = index.address_profile(query)
    px = Decimal(str(ltc_usd_price))
    n = prof['native_ltc']
    rec_ltc = Decimal(n['reclaimable_dust_ltc'])
    rec_usd = (rec_ltc * px).quantize(Decimal('0.01'), rounding=ROUND_DOWN)

    top_handle = (
        prof['resolved_domain']['domain']
        if prof.get('resolved_domain')
        else (prof['artifacts']['canonical_domains'][0]['domain'] if prof['artifacts']['canonical_domains'] else prof['address'][:12])
    )
    ref_link = f'https://litepolis.com/?ref={top_handle}'

    share_zh = (
        f'刚用 Litepolis 给 2023 年的莱特币老钱包做了免费体检！'
        f'自动锁死保护了我 {n["protected_utxo_count"]} 个首发域名和纯数字靓号，'
        f'还从 {n["reclaimable_utxo_count"]} 张作废旧铭文单里无损找回了 {n["reclaimable_dust_ltc"]} 枚真 LTC（约 ${rec_usd}）！'
        f'打过莱特币铭文的老玩家快去查查旧钱包：{ref_link}'
    )
    share_en = (
        f'Just ran a free non-custodial wallet scan on Litepolis! '
        f'Burn-locked {n["protected_utxo_count"]} valuable .ltc domains & numbers while reclaiming '
        f'{n["reclaimable_dust_ltc"]} trapped LTC (~${rec_usd}) from {n["reclaimable_utxo_count"]} old duplicate inscriptions. '
        f'Check your 2023 Litecoin wallet: {ref_link}'
    )
    return {
        'address': prof['address'],
        'handle': top_handle,
        'reclaimable_ltc': n['reclaimable_dust_ltc'],
        'reclaimable_usd': str(rec_usd),
        'reclaimable_utxo_count': n['reclaimable_utxo_count'],
        'protected_assets_count': n['protected_utxo_count'],
        'domains_owned': len(prof['artifacts']['canonical_domains']),
        'numbers_owned': len(prof['artifacts']['canonical_numbers']),
        'referral_link': ref_link,
        'share_copy_zh': share_zh,
        'share_copy_en': share_en,
    }


def simulate_domain_referral(index, *, handle='888.ltc', monthly_volume_usd_str='200000'):
    """Calculate passive referral rebates earned by .ltc/.lite domain owners bringing swap & yield users."""
    try:
        vol = Decimal(str(monthly_volume_usd_str).strip())
    except (InvalidOperation, ValueError) as exc:
        raise ValueError('Invalid monthly_volume_usd') from exc
    if not vol.is_finite() or vol < Decimal('100') or vol > Decimal('500000000'):
        raise ValueError('monthly_volume_usd must be between 100 and 500,000,000')

    prof = payfi.build_domain_checkout_profile(index, handle)
    # Standard platform PayFi router + Perp/Yield blended fee ~0.22% (22 bps); domain owner earns `referral_rebate_pct`% of fee!
    platform_gross_fee = (vol * Decimal('0.0022')).quantize(Decimal('0.01'), rounding=ROUND_DOWN)
    rebate_share = Decimal(prof['referral_rebate_pct']) / Decimal(100)
    monthly_earn = (platform_gross_fee * rebate_share).quantize(Decimal('0.01'), rounding=ROUND_DOWN)
    yearly_earn = (monthly_earn * Decimal(12)).quantize(Decimal('0.01'), rounding=ROUND_DOWN)

    return {
        'handle': prof['handle'],
        'vip_tier': prof['vip_tier'],
        'referral_url': prof['referral_url'],
        'checkout_url': prof['checkout_url'],
        'rebate_share_pct': prof['referral_rebate_pct'],
        'referred_monthly_volume_usd': str(vol.quantize(Decimal('0.01'))),
        'estimated_monthly_commission_usd': str(monthly_earn),
        'estimated_annual_commission_usd': str(yearly_earn),
    }


def growth_hub_snapshot(index, *, main_ref_height=3_254_820):
    """Build live automated X/Twitter Whale Broadcast posts, partner wallet embed snippet, and funnel metrics."""
    ov = index.network_overview()
    hv = macro.halving_metrics(ov['tip']['height'] if ov['tip']['height'] >= 100_000 else main_ref_height, ov['tip']['time'])

    posts = []
    for w in ov['recent_whales'][:4]:
        amt_fmt = f"{float(w['amount_ltc']):,.0f}"
        if w['kind'] == 'MWEB_SHIELD_PEGIN':
            zh = f"🔒 【隐私池大额转入】刚刚在区块 #{w['height']} 监测到 {amt_fmt} LTC 转入 MWEB 隐私资金池！当前全网隐私锁仓达 {int(float(ov['mweb_locked_ltc'])):,} LTC（账本 100% 校验吻合）。实时追踪 👉 https://litepolis.com"
            en = f"🔒 [MWEB SHIELD ALERT] {amt_fmt} $LTC just shielded into MWEB at Block #{w['height']}! Total MWEB Privacy Pool: {int(float(ov['mweb_locked_ltc'])):,} LTC (100% BLAKE3 verified). Live radar 👉 https://litepolis.com"
            tag = 'MWEB Peg-In'
        elif w['kind'] == 'MWEB_UNSHIELD_PEGOUT':
            zh = f"🔓 【隐私池大额转出预警】区块 #{w['height']} 监测到 {amt_fmt} LTC 从 MWEB 隐私池转出至公开地址。Litepolis 风控引擎核验账目正常，隐私币换干净 USDC 收银台 👉 https://litepolis.com"
            en = f"🔓 [MWEB UNSHIELD WATCH] {amt_fmt} $LTC unshielded from MWEB at Block #{w['height']}. HogEx supply conservation verified ✓ Need clean USDC settlement? 👉 https://litepolis.com"
            tag = 'MWEB Peg-Out'
        else:
            zh = f"🐋 【莱特币巨鲸异动】区块 #{w['height']} 发生 {amt_fmt} LTC 大额主网转账！距离 2027 第四次减半仅剩 {hv['days_remaining']} 天（#{hv['target_halving_height']:,}）。查巨鲸与生息金库 👉 https://litepolis.com"
            en = f"🐋 [LTC WHALE ALERT] {amt_fmt} $LTC moved on-chain at Block #{w['height']}! Only {hv['days_remaining']} days left until Litecoin Halving #4. Track whales & earn yLTC yield 👉 https://litepolis.com"
            tag = 'Whale Move'
        posts.append({
            'height': w['height'],
            'txid': w['txid'],
            'tag': tag,
            'amount_ltc': w['amount_ltc'],
            'tweet_zh': zh,
            'tweet_en': en,
        })

    return {
        'brand': 'Litepolis Growth & Distribution Engine',
        'whale_broadcasts': posts,
        'default_referral_sim': simulate_domain_referral(index, handle='888.ltc', monthly_volume_usd_str='200000'),
        'partner_wallet_sdk': {
            'badge_label_zh': '🛡️ 已由 Litepolis 防误烧护盾保护（自动隔离值钱域名与靓号）',
            'badge_label_en': '🛡️ Protected by Litepolis Burn-Shield (Valuable .ltc & Numbers Locked)',
            'free_api_endpoint': 'GET https://api.litepolis.com/v1/address?q=<user_ltc_address>',
            'integration_benefit_zh': '第三方钱包 10 分钟免费接入防误烧提示，底部自带“去 Litepolis 提取废铭文真币 / 存币生息”官方导流入口。',
            'integration_benefit_en': 'Partner wallets integrate burn-protection in 10 mins for free while routing users to Litepolis dust-reclaim & yLTC vaults.',
        },
        'user_funnel_stages': [
            {
                'stage': 'Stage 1 (Months 1–3)',
                'target_mau': '10,000 – 30,000',
                'hook_zh': '靠“免费找回 2023 旧钱包废铭文里压着的真莱特币”引爆老社群裂变',
                'hook_en': 'Viral free 2023 wallet scan & trapped LTC reclamation hook across X/Telegram communities',
            },
            {
                'stage': 'Stage 2 (Months 4–9)',
                'target_mau': '50,000 – 150,000',
                'hook_zh': '靠“隐私币 40 秒换干净 U 收银台 + .ltc 域名持有人返佣 + 巨鲸推特自动播报”建立稳定日活',
                'hook_en': 'MWEB-to-clean-USDC checkout + .ltc domain referral rebates + automated X whale bot',
            },
            {
                'stage': 'Stage 3 (Months 10–18 · 2027 Halving)',
                'target_mau': '300,000 – 800,000+',
                'hook_zh': '二层官方孵化推荐 + 合作钱包导流，大资金涌入 yLTC 生息金库与白银/实物铜减半合约',
                'hook_en': 'LitVM ecosystem spotlight + partner wallet SDK funneling TVL into yLTC vaults & Silver/Copper perps',
            },
        ],
    }
