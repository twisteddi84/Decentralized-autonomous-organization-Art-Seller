const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  const fMONA = "0xCafac3dD18aC6c6e92c921884f9E4176737C052c";
  const fSTARRY = "0x9f1ac54BEF0DD2f6f3462EA0fa94fC62300d3a8e";

  const Governor = await ethers.getContractFactory("NFTGovernance");

  console.log("🚀 Deploying DAO for fMONA...");
  const governorMona = await Governor.deploy(fMONA);
  await governorMona.waitForDeployment();
  console.log("✅ fMONA DAO deployed at:", await governorMona.getAddress());

  console.log("🚀 Deploying DAO for fSTARRY...");
  const governorStarry = await Governor.deploy(fSTARRY);
  await governorStarry.waitForDeployment();
  console.log("✅ fSTARRY DAO deployed at:", await governorStarry.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});