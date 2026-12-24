# Litepolis V6.0 · 莱特币版 UniSat 超级工作台

**Litepolis V6.0** 是对标 **UniSat × Litescribe × Chikun** 并深度融合 **2027 莱特币第四次减半 + LitVM 智能合约二层** 的全功能开源旗舰门户。全程 100% 免托管只读安全架构，绝不触碰用户私钥。

## 七大完整工作台

1. **首页 · 2027 减半与全网总览**：实时展示 `#3,360,000` 减半倒计时、LTC 实时价格与市值、全网 **2,685 万+ 张真实铭文 & 689+ 莱特符文**、LitVM 二层实时高度、Base `cbLTC` 实时流通量、LTC-20 热门榜与最新铭刻快讯。
2. **浏览器 · UniScan（100% 主网真数据）**：全网最新铭文实时瀑布墙（同源安全直读链上真图与文本/JSON/域名）、689+ 真实莱特币符文（Runes）总表、实时区块与内存池交易广播，支持站内弹窗直接透视任意区块、交易输入输出与铭文档案。
3. **LTC-20 深度中心**：收录热门全流通与正在铸造（可免费抢打）代币，支持筛选搜索；单币种主页配备多周期交互式 SVG 价格走势图、三套开源账本对账证明、Top 持币大户榜与最新链上流转记录。
4. **专业交易市场（Marketplace）**：覆盖 **LTC-20 代币 + `.ltc/.lite` 首发域名与纯数字靓号 + 精选早期铭文合集** 三大专场；支持 **Litescribe 扑克牌网格 ⇄ Chikun 阶梯深度订单簿** 一键切换、滑条一键扫底价自动算均价与免托管上架。
5. **五合一铭刻中心（Inscribe）**：对标 UniSat Inscribe，完整覆盖 **LTC-20 批量连打（1~50张）+ 已打完防废单红灯秒拦截**、**`.ltc` 域名多行实时查重抢注**、**纯文本/靓号**、**图片/单文件本地估价**、以及 **PermaVault 大文件永久档案馆（自动分片 + XOR 纠错备份 + 链上清单还原）**。
6. **二层闪兑与生息（InSwap & LitVM）**：对标 UniSat InSwap，提供 `wLITE / zkLTC` 等二层 AMM 秒买秒卖池与 LP 做市池（老玩家享 0.15% 半价费率），集成 LitVM 一键加网络、水龙头、防女巫打卡清单与闲置 LTC 生息计算器。
7. **多钱包连接 & 真实 UTXO 防误烧管家**：支持 `Litescribe / UniSat / OKX / MetaMask` 插件钱包连接或免插件绑定地址（支持多地址逗号合并总账单），直连主网真实 UTXO 自动做 **红绿灯三级分类（可放心花纯 LTC / 自动加锁保护真铭文与头号域名 / 废铭文可提回垫底真 LTC）**。

## 本地一键启动（Python 3.11+ / 3.12，零第三方依赖）

```bash
python3 -B -m unittest discover -s tests -v
python3 -B -m litesight.demo_seed --db /tmp/litesight-showcase.sqlite3
python3 -B -m litesight.api --db /tmp/litesight-showcase.sqlite3 --port 8780
```

打开浏览器访问 `http://127.0.0.1:8780/` 即可体验完整系统。
