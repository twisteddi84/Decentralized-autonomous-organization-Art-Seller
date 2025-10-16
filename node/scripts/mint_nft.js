const { ethers } = require("hardhat");

async function main() {
  const [owner] = await ethers.getSigners();
  const nftAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // <-- substitui pelo endereço correto

  const nft = await ethers.getContractAt("NFTCollection", nftAddress);

  // NFT 1: Mona Lisa
  const tx1 = await nft.mint(
    owner.address,
    "Mona Lisa",
    "Leonardo da Vinci",
    "1503",
    "Renaissance",
    "Louvre, Paris",
    "https://ipfs.io/ipfs/EXEMPLOHASH1"
  );
  await tx1.wait();
  console.log("✅ NFT criado para 'Mona Lisa'.");

  // NFT 2: Starry Night
  const tx2 = await nft.mint(
    owner.address,
    "Starry Night",
    "Vincent van Gogh",
    "1889",
    "Post-Impressionism",
    "MoMA, New York",
    "https://ipfs.io/ipfs/EXEMPLOHASH2"
  );
  await tx2.wait();
  console.log("✅ NFT criado para 'Starry Night'.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});