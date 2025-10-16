const { ethers } = require("hardhat");

async function main() {
  const nftAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // <-- já foi feito o deploy
  const [deployer] = await ethers.getSigners();

  console.log(`📦 Deploying Fractionalizer with deployer: ${deployer.address}`);

  const Fractionalizer = await ethers.getContractFactory("Fractionalizer");
  const fractionalizer = await Fractionalizer.deploy(nftAddress);

  await fractionalizer.waitForDeployment();

  const deployedAddress = await fractionalizer.getAddress();
  console.log(`✅ Fractionalizer deployed at: ${deployedAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});