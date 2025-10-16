const { ethers } = require("hardhat");

async function main() {
  const fractionalizerAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const fractionalizer = await ethers.getContractAt("Fractionalizer", fractionalizerAddress);

  for (let id = 0; id < 5; id++) {
    const fTokenAddr = await fractionalizer.fractionalTokens(id);
    console.log(`🔎 tokenId ${id}: ${fTokenAddr}`);
  }
}

main();