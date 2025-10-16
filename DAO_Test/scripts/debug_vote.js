const { ethers } = require("hardhat");

async function main() {
  const [owner, buyer] = await ethers.getSigners();

  const governorAddress = "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318";
  const tokenAddress = "0xCafac3dD18aC6c6e92c921884f9E4176737C052c";
  const proposalId = "94210344052858516401506468826919620287128688858606082467658566359337921667817"; // atualiza se necessário

  const governor = await ethers.getContractAt("NFTGovernance", governorAddress);
  const token = await ethers.getContractAt("FractionalToken", tokenAddress);

  // Ver estado da proposta
  const state = await governor.state(proposalId);
  console.log(`📌 Estado atual da proposta: ${state} (${[
    "Pending", "Active", "Canceled", "Defeated", "Succeeded", "Queued", "Expired", "Executed"
  ][Number(state)]})`);

  // Bloco de snapshot
  const snapshotBlock = await governor.proposalSnapshot(proposalId);
  console.log(`📦 Bloco de snapshot da proposta: ${snapshotBlock}`);

  // Poder de voto no snapshot
  const ownerVotes = await token.getPastVotes(owner.address, snapshotBlock);
  const buyerVotes = await token.getPastVotes(buyer.address, snapshotBlock);

  console.log(`🧮 Poder de voto no snapshot:`);
  console.log(`- Owner: ${ethers.formatEther(ownerVotes)} votos`);
  console.log(`- Buyer: ${ethers.formatEther(buyerVotes)} votos`);

  // Quem já votou?
  const voteEvents = await governor.queryFilter(
    governor.filters.VoteCast(null, null, null, null, null),
    snapshotBlock
  );

  if (voteEvents.length === 0) {
    console.log("🕵️‍♂️ Ninguém votou ainda.");
  } else {
    console.log("🗳️ Votos já submetidos:");
    for (const event of voteEvents) {
      const voter = event.args.voter;
      const support = ["Contra", "A favor", "Abstenção"][Number(event.args.support)];
      const weight = ethers.formatEther(event.args.weight);
      console.log(`- ${voter} votou '${support}' com ${weight} votos`);
    }
  }

  // Delegações atuais
  const ownerDelegate = await token.delegates(owner.address);
  const buyerDelegate = await token.delegates(buyer.address);
  console.log(`\n🙋‍♂️ Delegações atuais:`);
  console.log(`- Owner delegou para: ${ownerDelegate}`);
  console.log(`- Buyer delegou para: ${buyerDelegate}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});