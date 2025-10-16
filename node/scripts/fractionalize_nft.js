const { ethers } = require("hardhat");

async function main() {
  const [owner] = await ethers.getSigners();

  const nftAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // Novo NFT
  const fractionalizerAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; // Novo

  const nft = await ethers.getContractAt("NFTCollection", nftAddress);
  const fractionalizer = await ethers.getContractAt("Fractionalizer", fractionalizerAddress);

  const nfts = [
    { id: 0, name: "Mona Lisa Shares", symbol: "fMONA", shares: ethers.parseEther("100") },
    { id: 1, name: "Starry Night Shares", symbol: "fSTARRY", shares: ethers.parseEther("150") },
  ];

  for (const nftData of nfts) {
    console.log(`✅ A aprovar NFT #${nftData.id}...`);
    const approveTx = await nft.approve(fractionalizerAddress, nftData.id);
    await approveTx.wait();

    console.log(`🔐 Fracionalizando NFT #${nftData.id}...`);
    const tx = await fractionalizer.fractionalize(
      nftData.id,
      nftData.shares,
      nftData.name,
      nftData.symbol
    );
    await tx.wait();

    const fNFTAddr = await fractionalizer.fractionalTokens(nftData.id);
    console.log(`✅ fNFT #${nftData.id} criado no endereço: ${fNFTAddr}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
