const { ethers } = require("hardhat");

async function main() {
  const [owner, buyer] = await ethers.getSigners();

  // Atualiza conforme necessário
  const governorAddress = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6";
  const boxAddress = "0x610178dA211FEF7D417bC0e6FeD39F05609AD788";
  const newNota = "Testar nota correta"; // <- atualiza este valor para testar diferentes notas

  // Ligar aos contratos
  console.log("🔍 Ligando aos contratos...");
  const governor = await ethers.getContractAt("NFTGovernance", governorAddress);
  const box = await ethers.getContractAt("Box", boxAddress);

  // Codificar chamada à função setNota(string)
  const encodedFunctionCall = box.interface.encodeFunctionData("setNota", [newNota]);
  console.log("🧬 Calldata gerado:", encodedFunctionCall);

  const proposalDescription = "Alterar nota do quadro para nova proposta";

  console.log("📨 A criar proposta...");
  const tx = await governor.connect(buyer).propose(
    [boxAddress], // targets
    [0],          // values
    [encodedFunctionCall], // calldatas
    proposalDescription
  );

  const receipt = await tx.wait();
  const event = receipt.logs.map(log => {
    try {
      return governor.interface.parseLog(log);
    } catch {
      return null;
    }
  }).find(e => e && e.name === "ProposalCreated");

  if (event) {
    const proposalId = event.args.proposalId.toString();
    console.log(`✅ Proposta criada com ID: ${proposalId}`);
    console.log(`📝 Descrição: ${proposalDescription}`);
    console.log(`📝 Nota proposta: ${newNota}`);
    console.log(`📦 Alvo: ${boxAddress}`);
  } else {
    console.error("❌ Falha ao extrair o ProposalCreated do recibo.");
  }
}

main().catch((error) => {
  console.error("💥 Erro ao criar proposta:", error);
  process.exit(1);
});