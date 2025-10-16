const { ethers } = require("hardhat");

async function main() {
  const NFTCollection = await ethers.getContractFactory("NFTCollection");
  const nft = await NFTCollection.deploy();
  await nft.waitForDeployment();

  console.log("✅ NFTCollection deployed at:", await nft.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
