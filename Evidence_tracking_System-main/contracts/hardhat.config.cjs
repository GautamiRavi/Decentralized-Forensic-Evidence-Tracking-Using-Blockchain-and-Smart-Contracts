require("@nomicfoundation/hardhat-toolbox");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const accounts = [];
if (process.env.SEPOLIA_PRIVATE_KEY) {
  accounts.push(process.env.SEPOLIA_PRIVATE_KEY.startsWith("0x") ? process.env.SEPOLIA_PRIVATE_KEY : "0x" + process.env.SEPOLIA_PRIVATE_KEY);
}

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "",
      accounts,
    },
  },
};
