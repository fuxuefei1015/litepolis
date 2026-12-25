# Litepolis V8.0 · 莱特币全生态旗舰伙伴工作台

**Litepolis V8.0** 是对标 **Mempool.space × UniSat × Jupiter × Nexus** 并深度贴合莱特币「数字白银 · 15年零宕机 · Scrypt 联合挖矿 · MWEB 隐私支付 · LitVM 二层」核心基因的全栈开源基础设施套件。全程严守 **100% 免托管、零私钥接触** 安全红线。

## 七大核心工作台与真实闭环能力

1. **总览 · 2027 减半 & 3D 实时出块传送带**：Mempool 风格 3D 等距实时区块立方体传送带、第四次减半倒计时（`#3,360,000`）、全网 2,685 万+ 铭文与 689+ 符文、Scrypt 算力、LitVM 二层与 Base `cbLTC` 实时总览，支持中英双语一键切换。
2. **UniScan · Scrypt 联合挖矿与 MWEB 中心**：2,685 万铭文实时瀑布墙（链上真图与原文直读）、689+ 符文榜、区块与交易输入输出站内透视，以及 **Antminer L11 Pro / L9 一挖七币（LTC + DOGE + BELLS + PEP）日收益与 2027 减半抗压测算台**。
3. **LTC-20 公立三规对账中心**：同时核验 Ordinals 首发规则、Litescribe 账本与 UniSat BRC-20 v0.9 规范；配备多周期 SVG 价格面积走势图、持币大户榜与最新链上成交流。
4. **BIP-174 免托管原子交易市场（SQLite 持久挂单库）**：覆盖 **LTC-20 代币 + `.ltc/.lite` 首发域名 + 早期铭文合集**；支持 **真实链上验资上架入库、随时撤单、双视图扫货、自动隔离买家铭文构造标准 BIP-174 `.psbt` 签名包下载、插件钱包 `signPsbt` 与主网广播**。
5. **五合一铭刻中心 & 大文件永久档案馆**：支持 LTC-20 批量连打（含已打完防废单红灯秒拦截）、`.ltc` 域名批量查重抢注、纯文本/单文件本地估价、PermaVault 大文件分片 + XOR 纠错备份，并真实生成持久化的 **`ord wallet batch` YAML 上链批处理包**。
6. **二层 · LitVM 闪兑与真实链上打卡**：提供 InSwap 二层 AMM 秒买秒卖池与 LP 做市池（老玩家 VIP 0.15% 半价费率），支持一键把 LitVM (`Chain ID 4441`) 加入钱包并**直接向测试网发送带 `.ltc` 身份铭记的真实二层链上打卡交易**。
7. **钱包防误烧 · LiteID (`.ltc`) 收款门牌 · 开放生态与合约中心**：
   - 直连主网真实 UTXO 做红绿灯三级防误烧分类，一键生成真实 **BIP-174 零钱合并 / 废铭文提真 LTC 签名包** 与主网已签名交易广播台；
   - **LiteID (`.ltc`) 永久数字名片台**：在线创建并保存 `.ltc` 全球收款主页（带几何收款二维码、`litecoin:` 支付链接与链上永久绑定 JSON）；
   - **开放 API 在线调试台 & 合约库**：在线实测 8 大开放 REST 接口，直接审阅 3 份无托管 Solidity 合约（含 `LitepolisPartnerRegistry.sol`）与一键海外全节点 Ubuntu VPS 装机脚本。

## 本地一键启动（Python 3.12，零第三方依赖）

```bash
python3 -B -m unittest discover -s tests -v
python3 -B -m litesight.demo_seed --db /tmp/litesight-showcase.sqlite3
python3 -B -m litesight.api --db /tmp/litesight-showcase.sqlite3 --port 8780
```
