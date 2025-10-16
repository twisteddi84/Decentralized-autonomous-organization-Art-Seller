const { ethers } = require("hardhat");

async function main() {
  const [owner, buyer] = await ethers.getSigners();

  const governorAddress = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6";
  const proposalId = "61035435681607315423915995618216776553490967890720700930769320303463703488541"; // atualiza se necessário

  const governor = await ethers.getContractAt("NFTGovernance", governorAddress);

  const state = await governor.state(proposalId);

  if (state.toString() === "1") {
    console.log(`✅ Proposta está ativa (estado: ${state}). A votar agora...`);

    const voteTx = await governor.connect(buyer).castVote(proposalId, 1); // 1 = A favor
    await voteTx.wait();

    console.log("✅ Voto submetido com sucesso!");
  } else {
    console.log(`⚠️ Proposta não está ativa. Estado atual: ${state}`);
  }

}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});