const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("👷 Deploying with:", deployer.address);

  // Deploy NFTCollection
  const NFT = await ethers.getContractFactory("NFTCollection");
  const nft = await NFT.deploy();
  await nft.waitForDeployment();
  console.log("🎨 NFTCollection deployed at:", await nft.getAddress());

  // Deploy Fractionalizer
  const Fractionalizer = await ethers.getContractFactory("Fractionalizer");
  const fractionalizer = await Fractionalizer.deploy(await nft.getAddress());
  await fractionalizer.waitForDeployment();
  console.log("🧩 Fractionalizer deployed at:", await fractionalizer.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});