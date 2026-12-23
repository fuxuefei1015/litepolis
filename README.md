# Litesight V2.0 · 莱特币全生态门户、隐私风控、域名闪兑收银台、yLTC 生息金库与白银实物铜合约套件

**Litesight V2.0** 是一套面向 **2027 莱特币减半 + 现货 ETF + MWEB 隐私层 + LitVM 智能合约二层** 时代的“前店流量底座 + 后厂金融变现”完整开源套件，严格遵循**零私钥接触、非托管**安全底线。

---

## 八大功能板块一览

1. **主网全景账本与巨鲸雷达**（`litesight/wire.py`, `litesight/indexer.py`）：区块/交易深度透视、2023 真实莱特币主网区块核验（`$LITE` / `$COIN` / `$MAIN`）、大额异动监控。
2. **MWEB 隐私池透视与交易所异常风控报警台**（`litesight/shield.py`）：双图表追踪隐私池锁仓 + 独立核验 `HogEx + BLAKE3` 总账，异常大额转出即时触发风控预警 Webhook。
3. **2027 第四次减半与华尔街机构/实物 RWA 追踪**（`litesight/macro.py`）：`#3,360,000` 减半倒计时沙盘，追踪纳斯达克 `LTCC`、`Lite Strategy`、`Canton cLTC` 及基金会与 `Toto Finance` 实物阴极铜代币 `CuTT`。
4. **二层网络与 `.ltc / .lite` 域名、纯数字靓号首发查重器**（`litesight/artifacts.py`）：严格按“先到先得”规则一秒查重并自动屏蔽重名废单。
5. **`yLTC` 存币生息金库**（`contracts/src/YLTCVault.sol`, `litesight/earn.py`）：标准 ERC-4626 非托管生息金库合约（紧急暂停绝不锁提现）+ 在线收益测算与存入指令生成。
6. **域名收银台与隐私币换合规稳定币 (USDC) 路由**（`litesight/payfi.py`）：`.ltc / .lite` 域名持有人享最高省 `67%` VIP 费率折扣，支持隐私币无托管闪兑干净 `USDC` 及 `x402` 收款意图协议。
7. **LitVM 数字白银与实物铜链上永续合约**（`contracts/src/SilverCopperPerpEngine.sol`, `litesight/perps.py`）：用 `zkLTC` 交易 `LTC / 白银 (XAG) / 实物铜 (CuTT) / BTC` 涨跌，内置强平价与盈亏沙盘。
8. **多地址全家桶盘点、老铭文提真币与开放 API**（`litesight/psbt.py`, `litesight/api.py`）：一键合并盘点同一钱包下多个地址，安全隔离值钱域名并提取废铭文里的真 LTC。

---

## 本地一键启动

需要 **Python 3.11+**（零第三方依赖包）：

```bash
python3 -B -m unittest discover -s tests -v
python3 -B -m litesight.demo_seed --db /tmp/litesight-showcase.sqlite3
python3 -B -m litesight.api --db /tmp/litesight-showcase.sqlite3 --port 8780
```

打开浏览器访问 `http://127.0.0.1:8780/` 即可体验中英双语完整系统。
