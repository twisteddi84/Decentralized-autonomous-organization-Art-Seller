const { ethers } = require("hardhat");

async function main() {
  // 📦 Endereço do contrato Box
  const boxAddress = "0x610178dA211FEF7D417bC0e6FeD39F05609AD788"; // Atualiza se necessário

  // 🔌 Conectar ao contrato
  const box = await ethers.getContractAt("Box", boxAddress);

  // 📝 Ler a nota atual
  const notaAtual = await box.getNota();

  console.log("📝 Nota atual no contrato Box:", notaAtual);
}

main().catch((error) => {
  console.error("💥 Erro ao ler a nota:", error);
  process.exit(1);
});