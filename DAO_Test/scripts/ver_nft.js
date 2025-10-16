const { ethers } = require("hardhat");

async function main() {
  const [_, user] = await ethers.getSigners();
  const nftAddress = "SEU_ENDERECO_DO_CONTRATO_NFT";

  const nft = await ethers.getContractAt("NFTCollection", nftAddress, user);

  const total = await nft.totalSupply();
  console.log(`📦 Total de NFTs: ${total.toString()}\n`);

  for (let i = 0; i < total; i++) {
    const tokenId = await nft.tokenByIndex(i);
    const owner = await nft.ownerOf(tokenId);
    console.log(`🖼️ Token #${tokenId} está com: ${owner}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});