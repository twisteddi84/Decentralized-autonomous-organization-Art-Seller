const { ethers } = require("hardhat");

async function main() {
  const tokenIds = [0, 1]; // IDs dos NFTs criados
  const fractionalizerAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; // <- muda se necessário

  const fractionalizer = await ethers.getContractAt("Fractionalizer", fractionalizerAddress);
  const signers = await ethers.getSigners();

  for (let tokenId of tokenIds) {
    const fNFTAddress = await fractionalizer.fractionalTokens(tokenId);
    const fNFT = await ethers.getContractAt("FractionalToken", fNFTAddress);
    console.log(`\n🔍 fNFT do tokenId ${tokenId} está no endereço: ${fNFTAddress}`);

    for (let signer of signers) {
      const balance = await fNFT.balanceOf(signer.address);
      const delegatedTo = await fNFT.delegates(signer.address);
      if (balance > 0n) {
        console.log(`👤 ${signer.address} possui ${ethers.formatEther(balance)} fNFT e delegou para ${delegatedTo}`);
      }
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});