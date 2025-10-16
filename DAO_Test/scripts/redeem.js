const { ethers } = require("hardhat");

async function main() {
  const [owner, user] = await ethers.getSigners();
  const fractionalizerAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const tokenId = 1;

  const fractionalizer = await ethers.getContractAt("Fractionalizer", fractionalizerAddress, user);
  const fTokenAddress = await fractionalizer.fractionalTokens(tokenId);
  console.log(`🏷️ Endereço do fNFT: ${fTokenAddress}`);

  const fToken = await ethers.getContractAt("FractionalToken", fTokenAddress, user);
  const totalSupply = await fToken.totalSupply();
  const userBalance = await fToken.balanceOf(user.address);


  const approveTx = await fToken.approve(fractionalizerAddress, totalSupply);
  await approveTx.wait();
  console.log("✅ Aprovado");

  const redeemTx = await fractionalizer.redeem(tokenId);
  await redeemTx.wait();
  console.log("🎉 NFT resgatado com sucesso!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});