const { ethers } = require("hardhat");

async function main() {
  const governorAddress = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6";
  const proposalId = "25558263699356718673332273276329758633169569817135098594851497987350364908045";

  const governor = await ethers.getContractAt("NFTGovernance", governorAddress);

  // 📌 Estado da proposta
  const state = await governor.state(proposalId);
  const stateNames = [
    "Pending",    // 0
    "Active",     // 1
    "Canceled",   // 2
    "Defeated",   // 3
    "Succeeded",  // 4
    "Queued",     // 5
    "Expired",    // 6
    "Executed"    // 7
  ];
  console.log(`📌 Estado atual da proposta: ${state} (${stateNames[state] || "Desconhecido"})`);

  // 📊 Votos
  const [againstVotes, forVotes, abstainVotes] = await governor.proposalVotes(proposalId);
  console.log("📊 Votos atuais:");
  console.log("- A favor:", ethers.formatEther(forVotes));
  console.log("- Contra:", ethers.formatEther(againstVotes));
  console.log("- Abstenções:", ethers.formatEther(abstainVotes));

  // 🔍 Procurar o evento ProposalCreated manualmente
  const events = await governor.queryFilter("ProposalCreated");
  const matchingEvent = events.find(e => e.args.proposalId.toString() === proposalId);

  if (!matchingEvent) {
    console.error("❌ Evento ProposalCreated com esse proposalId não encontrado.");
    return;
  }

  // Informações da proposta
  const { proposer, targets, values, calldatas, description } = matchingEvent.args;

  console.log("👤 Proponente:", proposer);
  console.log("🎯 Target:", targets[0]);
  console.log("💰 Value:", values[0]);
  console.log("📝 Descrição da proposta:", description);

  // Decodificar calldata (assumindo função setNota(string))
  try {
    const iface = new ethers.Interface(["function setNota(string newNota)"]);
    const decoded = iface.decodeFunctionData("setNota", calldatas[0]);
    console.log("📝 Nota proposta:", decoded.newNota);
  } catch (err) {
    console.error("⚠️ Não foi possível decodificar o calldata.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});