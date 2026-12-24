# Litepolis V5.0 · 莱特币全生态总入口

**Litepolis V5.0** 是面向 **2027 莱特币第四次减半 + LitVM 智能合约二层 + 全链资产查账 + LTC-20 与 `.ltc` 老域名** 的一站式开源门户。全程纯只读、绝不碰私钥、资金永远留在用户自己钱包。

## 四大清晰频道

1. **总览 · 2027 减半**：直连莱特币主网与行情接口，实时展示第四次减半倒计时（`#3,360,000`）、LTC 实时币价与市值、LitVM 二层实时出块、Base 链 `cbLTC` 实时流通量、全网算力与最新出块。
2. **LitVM 二层与生息**：实时监控 LitVM LiteForge（Chain ID `4441`）节点状态，支持一键把网络加进浏览器钱包、官方领水/浏览器直达、可勾选保存的防女巫空投打卡清单、生态项目导航，以及闲置 LTC 收益测算。
3. **铭文与老域名**：内置老玩家 VIP 权益联动（持有 `LITE` 或 `.ltc` 老域名享全站手续费折扣与双倍积分）、链上实时 `.ltc / .lite` 老域名验真、LTC-20 热门铭文总表与标准刻录文本生成助手。
4. **全能查钱包**：输入任意莱特币主网地址（`ltc1...` / `L...` / `M...`）、EVM 地址（`0x...`）或 `.ltc` 域名，一张总账单实时查清主网真 LTC 余额、LitVM `zkLTC`、Base `cbLTC`、链上铭文与有效老域名。

## 本地一键启动（Python 3.9+，零第三方依赖）

```bash
python3 -B -m unittest discover -s tests -v
python3 -B -m litesight.demo_seed --db /tmp/litesight-showcase.sqlite3
python3 -B -m litesight.api --db /tmp/litesight-showcase.sqlite3 --port 8780
```

打开浏览器访问 `http://127.0.0.1:8780/` 即可使用。
