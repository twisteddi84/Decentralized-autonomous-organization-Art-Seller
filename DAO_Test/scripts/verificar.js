const { ethers } = require("hardhat");

async function main() {
  const [owner, signer] = await ethers.getSigners();

  const fractionalizerAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const tokenId = 1; // ou 1, dependendo do que usaste

  const fractionalizer = await ethers.getContractAt("Fractionalizer", fractionalizerAddress);

  const fTokenAddress = await fractionalizer.fractionalTokens(tokenId);
  const zeroAddress = "0x0000000000000000000000000000000000000000";

  if (fTokenAddress === zeroAddress) {
    console.log("❌ Nenhum fNFT encontrado para este tokenId.");
    return;
  }

  const fToken = await ethers.getContractAt("FractionalToken", fTokenAddress);
  const totalSupply = await fToken.totalSupply();
  const userBalance = await fToken.balanceOf(signer.address);

  console.log("🔎 fNFT address:", fTokenAddress);
  console.log("📦 Total supply:", totalSupply.toString());
  console.log("👤 Teu balance:", userBalance.toString());

  if (totalSupply.eq(userBalance)) {
    console.log("✅ Tens 100% dos fNFTs. Podes fazer redeem.");
  } else {
    console.log("❌ Ainda não tens 100% dos fNFTs.");
  }
}

main().catch((err) => {
  console.error("Erro:", err);
  process.exit(1);
});