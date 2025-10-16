const { ethers } = require("hardhat");

async function main() {
  const nftAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // <- substitui com o endereço real
  const nft = await ethers.getContractAt("NFTCollection", nftAddress);

  const nextId = await nft.nextTokenId();
  const lastTokenId = Number(nextId) - 1;
  console.log("Último NFT ID:", lastTokenId);
  const anteriorTokenId = lastTokenId - 1;
console.log("ID do NFT anterior:", anteriorTokenId);

  console.log(`🆔 Último token criado tem ID: ${lastTokenId}`);

  const metadata = await nft.getArtMetadata(lastTokenId);
  console.log("🎨 Metadados:");
  console.log(`- Nome: ${metadata.name}`);
  console.log(`- Artista: ${metadata.artist}`);
  console.log(`- Ano: ${metadata.year}`);
  console.log(`- Estilo: ${metadata.style}`);
  console.log(`- Localização: ${metadata.location}`);
  console.log(`- Imagem: ${metadata.image}`);

  const metadataAnterior = await nft.getArtMetadata(anteriorTokenId);
    console.log(`\n🎨 Metadados do NFT anterior (ID ${anteriorTokenId}):`)
    console.log(`- Nome: ${metadataAnterior.name}`);
    console.log(`- Artista: ${metadataAnterior.artist}`);
    console.log(`- Ano: ${metadataAnterior.year}`);
    console.log(`- Estilo: ${metadataAnterior.style}`);
    console.log(`- Localização: ${metadataAnterior.location}`);
    console.log(`- Imagem: ${metadataAnterior.image}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});