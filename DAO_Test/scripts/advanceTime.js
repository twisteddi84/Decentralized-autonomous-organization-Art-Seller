const { network } = require("hardhat");

async function main() {
  // Avançar 1 semana (604800 segundos) OU blocos
  await network.provider.send("evm_increaseTime", [7 * 24 * 60 * 60]); // 7 dias
  await network.provider.send("evm_mine"); // minar novo bloco

  console.log("⏩ Avançaste 1 semana no tempo.");
  const blocksToMine = 1; // simula o fim do período de votação

  for (let i = 0; i < blocksToMine; i++) {
    await network.provider.send("evm_mine");
  }

  console.log(`⛏️ Avançaste ${blocksToMine} blocos.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
