const { ethers } = require("hardhat");

async function main() {
  const governorMona = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6";
  const governorStarry = "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318";

  const Box = await ethers.getContractFactory("Box");

  console.log("📦 Deploying Box for Mona Lisa...");
  const boxMona = await Box.deploy(governorMona);
  await boxMona.waitForDeployment();
  console.log("✅ Box Mona Lisa deployed at:", await boxMona.getAddress());

  console.log("📦 Deploying Box for Starry Night...");
  const boxStarry = await Box.deploy(governorStarry);
  await boxStarry.waitForDeployment();
  console.log("✅ Box Starry Night deployed at:", await boxStarry.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});