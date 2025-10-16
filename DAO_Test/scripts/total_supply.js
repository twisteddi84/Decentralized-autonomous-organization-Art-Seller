const { ethers } = require("hardhat");

async function main() {
  const fNFTs = {
    "Mona Lisa": "0xCafac3dD18aC6c6e92c921884f9E4176737C052c",
    "Starry Night": "0x9f1ac54BEF0DD2f6f3462EA0fa94fC62300d3a8e"
  };

  for (const [name, address] of Object.entries(fNFTs)) {
    const token = await ethers.getContractAt("FractionalToken", address);
    const total = await token.totalSupply();
    console.log(`🎨 ${name} fNFT total supply: ${ethers.formatEther(total)} tokens`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});