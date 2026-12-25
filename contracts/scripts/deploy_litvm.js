/**
 * Turnkey Hardhat Deployment Script for Litepolis V8.0 on LitVM LiteForge (Chain ID 4441)
 * Usage:
 *   DEPLOYER_PRIVATE_KEY=0x... npx hardhat run scripts/deploy_litvm.js --network litvm_liteforge
 */
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying Litepolis V8.0 suite to LitVM with account:", deployer.address);

  const Registry = await hre.ethers.getContractFactory("LitepolisPartnerRegistry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();
  console.log("LitepolisPartnerRegistry deployed to:", await registry.getAddress());

  if (process.env.ZKLTC_TOKEN_ADDR) {
    const Vault = await hre.ethers.getContractFactory("YLTCVault");
    const vault = await Vault.deploy(process.env.ZKLTC_TOKEN_ADDR, "Litepolis Yield zkLTC", "yLTC");
    await vault.waitForDeployment();
    console.log("YLTCVault (ERC-4626) deployed to:", await vault.getAddress());
  }

  if (process.env.WLITE_TOKEN_ADDR && process.env.ZKLTC_TOKEN_ADDR) {
    const Pool = await hre.ethers.getContractFactory("LTC20LitVMPool");
    const pool = await Pool.deploy("LITE", process.env.WLITE_TOKEN_ADDR, process.env.ZKLTC_TOKEN_ADDR);
    await pool.waitForDeployment();
    console.log("LTC20LitVMPool (wLITE/zkLTC InSwap) deployed to:", await pool.getAddress());
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
