const { ethers } = require("hardhat");

async function main() {
  const boxAddress = "0x610178dA211FEF7D417bC0e6FeD39F05609AD788"; // o mesmo da tua proposta
  const box = await ethers.getContractAt("Box", boxAddress);

  const daoAddress = await box.dao();
  console.log("📦 DAO configurado no Box:", daoAddress);

  const governorAddress = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6";
  console.log("🏛️  Endereço do Governor:", governorAddress);

  if (daoAddress.toLowerCase() !== governorAddress.toLowerCase()) {
    console.error("❌ O contrato Box NÃO reconhece o Governor como DAO autorizado.");
  } else {
    console.log("✅ O contrato Box reconhece o Governor como DAO.");
  }
}

main().catch((err) => {
  console.error("💥 Erro:", err);
  process.exit(1);
});