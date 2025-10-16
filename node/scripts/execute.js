const { ethers } = require("hardhat");

async function main() {
  console.log("🔍 Ligando ao contrato do Governor...");

  const governorAddress = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6";
  const proposalId = "61035435681607315423915995618216776553490967890720700930769320303463703488541";
  const boxAddress = "0x610178dA211FEF7D417bC0e6FeD39F05609AD788";

  const governor = await ethers.getContractAt("NFTGovernance", governorAddress);

  console.log("📥 A recuperar eventos ProposalCreated...");
  const events = await governor.queryFilter("ProposalCreated");
  const matchingEvent = events.find(e => e.args.proposalId.toString() === proposalId);

  if (!matchingEvent) {
    console.error("❌ Evento ProposalCreated não encontrado.");
    return;
  }

  console.log("✅ Evento encontrado. A extrair dados da proposta...");

  // Converter os dados para arrays mutáveis
  const targets = Array.from(matchingEvent.args.targets);
  const values = Array.from(matchingEvent.args.values);
  const calldatas = Array.from(matchingEvent.args.calldatas);
  const description = matchingEvent.args.description;
  const descriptionHash = ethers.keccak256(ethers.toUtf8Bytes(description));

  console.log("🎯 Target(s):", targets);
  console.log("💰 Value(s):", values);
  console.log("🧬 Calldata(s):", calldatas);
  console.log("📝 Descrição:", description);
  console.log("🔑 Hash da descrição:", descriptionHash);

  // Decodificar o conteúdo da proposta
  const iface = new ethers.Interface(["function setNota(string newNota)"]);
  const decoded = iface.decodeFunctionData("setNota", calldatas[0]);
  console.log("🔍 Novo valor de nota a ser definido:", decoded.newNota);

  const states = {
    0: "Pending",
    1: "Active",
    2: "Canceled",
    3: "Defeated",
    4: "Succeeded",
    5: "Queued",
    6: "Expired",
    7: "Executed"
  };

  let state = await governor.state(proposalId);
  console.log(`📌 Estado atual da proposta: ${state} (${states[state]})`);

  if ([2, 3, 6, 7].includes(Number(state))) {
    console.log(`❌ Proposta está em estado terminal (${states[state]}). Não pode ser executada.`);
    return;
  }

  // Esperar até o estado ser "Succeeded" (4)
  while (Number(state) !== 4) {
    console.log(`⏳ Aguardando estado 'Succeeded' (4)... Estado atual: ${state} (${states[state]})`);
    await ethers.provider.send("evm_mine"); // simula mineração no localhost
    state = await governor.state(proposalId);
  }

  const box = await ethers.getContractAt("Box", boxAddress);
  const encodedFunctionCall = box.interface.encodeFunctionData("setNota", [decoded.newNota]);

  // Executar
  console.log("🚀 Proposta pronta. A executar agora...");
  try {
    const executeTx = await governor.execute(
    [boxAddress],
    [0],
    [encodedFunctionCall],
    descriptionHash
  );
    const receipt = await executeTx.wait();
    console.log(`✅ Proposta executada com sucesso! Tx Hash: ${receipt.hash}`);
  } catch (err) {
    console.error("💥 Erro ao executar proposta:", err);
  }
}

main().catch((err) => {
  console.error("💥 Erro inesperado:", err);
  process.exit(1);
});