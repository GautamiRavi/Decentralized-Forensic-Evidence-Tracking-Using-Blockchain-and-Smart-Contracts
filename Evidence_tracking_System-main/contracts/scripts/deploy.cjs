const hre = require("hardhat");

async function main() {
  console.log("====================================================");
  console.log("Deploying ForensicEvidenceRegistry to network:", hre.network.name);
  console.log("====================================================");

  const [deployer] = await hre.ethers.getSigners();
  if (!deployer) {
    throw new Error("No deployer account configured. Please set SEPOLIA_PRIVATE_KEY in .env");
  }

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Deployer Address:", deployer.address);
  console.log("Deployer Balance:", hre.ethers.formatEther(balance), "ETH");

  if (balance === 0n) {
    console.warn("WARNING: Deployer account balance is 0 ETH. Ensure you have Sepolia testnet ETH from a faucet.");
  }

  const Registry = await hre.ethers.getContractFactory("ForensicEvidenceRegistry");
  const registry = await Registry.deploy();

  await registry.waitForDeployment();
  const address = await registry.getAddress();

  console.log("----------------------------------------------------");
  console.log("SUCCESS: ForensicEvidenceRegistry deployed!");
  console.log("CONTRACT ADDRESS:", address);
  console.log("Etherscan Sepolia Explorer: https://sepolia.etherscan.io/address/" + address);
  console.log("----------------------------------------------------");
  console.log("ACTION REQUIRED: Copy this address into your .env file as:");
  console.log("EVIDENCE_REGISTRY_ADDRESS=" + address);
  console.log("====================================================");
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
