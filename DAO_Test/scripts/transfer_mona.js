const { ethers } = require("hardhat");

async function main() {
  const [owner, buyer] = await ethers.getSigners();

  const fMonaAddress = "0x9f1ac54BEF0DD2f6f3462EA0fa94fC62300d3a8e";
  const fMona = await ethers.getContractAt("FractionalToken", fMonaAddress);

  // Mostrar balances antes
  const beforeOwner = await fMona.balanceOf(owner.address);
  const beforeBuyer = await fMona.balanceOf(buyer.address);
  console.log(`💼 Antes da transferência:`);
  console.log(`Owner: ${ethers.formatEther(beforeOwner)} fMONA`);
  console.log(`Buyer: ${ethers.formatEther(beforeBuyer)} fMONA`);

  // Transferir 50 tokens do owner para o buyer
  const amount = ethers.parseEther("150");
  const tx = await fMona.transfer(buyer.address, amount);
  await tx.wait();

  // Delegar votos ao próprio comprador
  const fMonaAsBuyer = fMona.connect(buyer);
  const delegateTx = await fMonaAsBuyer.delegate(buyer.address);
  await delegateTx.wait();

  //avançar o bloco para garantir que a delegação seja refletida
    await ethers.provider.send("evm_mine", []);

  // Mostrar balances depois
  const afterOwner = await fMona.balanceOf(owner.address);
  const afterBuyer = await fMona.balanceOf(buyer.address);
  console.log(`✅ Após a transferência e delegação:`);
  console.log(`Owner: ${ethers.formatEther(afterOwner)} fMONA`);
  console.log(`Buyer: ${ethers.formatEther(afterBuyer)} fMONA`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});