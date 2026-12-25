/**
 * Hardhat Deployment Configuration for Litesight EVM Protocols:
 * - LitVM LiteForge Testnet (Zeeve Enterprise Rollup Infrastructure)
 * - Base L2 (Coinbase cbLTC Liquidity Hub)
 */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 }
    }
  },
  paths: {
    sources: "./src"
  },
  networks: {
    litvm_liteforge: {
      url: process.env.LITVM_RPC_URL || "https://rpc.testnet.liteforge.zeeve.net",
      chainId: Number(process.env.LITVM_CHAIN_ID || 4441),
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [process.env.DEPLOYER_PRIVATE_KEY] : []
    },
    base_mainnet: {
      url: process.env.BASE_RPC_URL || "https://mainnet.base.org",
      chainId: 8453,
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [process.env.DEPLOYER_PRIVATE_KEY] : []
    }
  }
};
