const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  const fNFTs = {
    fMONA: "0xCafac3dD18aC6c6e92c921884f9E4176737C052c",
    fSTARRY: "0x9f1ac54BEF0DD2f6f3462EA0fa94fC62300d3a8e",
  };

  // 1️⃣ Deploy da implementação da DAO clonável
  const ImplFactory = await ethers.getContractFactory("NFTGovernanceImplementation");
  console.log("🚀 Deploying NFTGovernance implementation...");
  const impl = await ImplFactory.deploy();
  await impl.waitForDeployment();
  const implAddress = await impl.getAddress();
  console.log("✅ NFTGovernance base deployed at:", implAddress);

  // 2️⃣ Deploy da fábrica DAOFactory
  const Factory = await ethers.getContractFactory("DAOFactory");
  console.log("\n🏭 Deploying DAOFactory...");
  const factory = await Factory.deploy(implAddress);
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log("✅ DAOFactory deployed at:", factoryAddress);

  // 3️⃣ Criar uma DAO clonada para cada fNFT
  for (const [name, fNFT] of Object.entries(fNFTs)) {
    console.log(`\n🧬 Clonando DAO para ${name}...`);
    const tx = await factory.createDAO(fNFT, `DAO for ${name}`);
    const receipt = await tx.wait();

    const event = receipt.logs
      .map(log => {
        try {
          return factory.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .find(e => e?.name === "DAOCreated");

    if (event) {
      console.log(`✅ ${name} DAO clonada em:`, event.args.dao);
    } else {
      console.log(`⚠️ Evento DAOCreated não encontrado para ${name}`);
    }
  }
}

main().catch((error) => {
  console.error("❌ Erro ao executar script:", error);
  process.exitCode = 1;
});