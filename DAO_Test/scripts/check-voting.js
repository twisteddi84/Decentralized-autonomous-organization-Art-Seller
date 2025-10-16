const { ethers } = require("hardhat");

async function main() {
  const [owner, buyer] = await ethers.getSigners();

  // Endereço do token fNFT (exemplo: fMONA)
  const tokenAddress = "0xCafac3dD18aC6c6e92c921884f9E4176737C052c"; 
  const token = await ethers.getContractAt("FractionalToken", tokenAddress);

  // Saldo de tokens
  const balance = await token.balanceOf(buyer.address);
  console.log(`👤 O buyer tem ${ethers.formatEther(balance)} fNFT tokens.`);

  // Delegação
  const delegatee = await token.delegates(buyer.address);
  if (delegatee === ethers.ZeroAddress) {
    console.log("❌ O buyer ainda NÃO delegou os votos.");
  } else {
    console.log(`✅ O buyer delegou os votos para: ${delegatee}`);
  }

  // Poder de voto atual
  const votingPower = await token.getVotes(buyer.address);
  console.log(`📊 Poder de voto atual do buyer: ${ethers.formatEther(votingPower)} votos.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});