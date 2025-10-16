// src/components/DAOInterface.js
import React, { useEffect, useState } from "react";
import { useLocation, useHistory } from "react-router-dom";
import { ethers } from "ethers";
import DAO_REGISTRY_ABI from "../DAORegistryABI.json";
import GOVERNOR_ABI from "../DAOabi.json";
import "../DAOInterface.css";

const DAO_REGISTRY_ADDRESS = "0xA21DDc1f17dF41589BC6A5209292AED2dF61Cc94";
const FRACTIONALIZER_ADDRESS = "0x2F54D1563963fC04770E85AF819c89Dc807f6a06";

const stateNames = [
  "Pending", "Active", "Canceled", "Defeated",
  "Succeeded", "Queued", "Expired", "Executed"
];

function DAOInterface() {
  const { search } = useLocation();
  const history = useHistory();
  const params = new URLSearchParams(search);
  const daoAddress = params.get("tokenaddress");

  const [tokenId, setTokenId] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [signer, setSigner] = useState(null);
  const [signerAddress, setSignerAddress] = useState(null);
  const [refreshFlag, setRefreshFlag] = useState(false);
  const [isHolder, setIsHolder] = useState(false);

  useEffect(() => {
    const connectWallet = async () => {
      if (window.ethereum) {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        const userSigner = provider.getSigner();
        setSigner(userSigner);
        const address = await userSigner.getAddress();
        setSignerAddress(address);
      }
    };
    connectWallet();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!daoAddress) return;

      const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
      const registry = new ethers.Contract(DAO_REGISTRY_ADDRESS, DAO_REGISTRY_ABI, provider);

      try {
        const tokenIdFromDAO = await registry.getTokenIdByGovernor(daoAddress);
        setTokenId(tokenIdFromDAO.toString());

        const proposalIds = await registry.getProposals(tokenIdFromDAO);
        const governor = new ethers.Contract(daoAddress, GOVERNOR_ABI, provider);
        const iface = new ethers.utils.Interface(["function setNota(string newNota)"]);
        const events = await governor.queryFilter("ProposalCreated");

        const enrichedProposals = await Promise.all(
          proposalIds.map(async (id) => {
            const state = await governor.state(id);
            const votes = await governor.proposalVotes(id);

            const event = events.find(e => e.args.proposalId.toString() === id.toString());
            if (!event) return null;

            const description = event.args.description;
            const targets = event.args.targets;
            const values = event.args.values;
            const calldatas = event.args.calldatas;
            const descriptionHash = ethers.utils.id(description);

            const decodedNota = (() => {
              try {
                return iface.decodeFunctionData("setNota", calldatas[0]).newNota;
              } catch {
                return null;
              }
            })();

            return {
              id: id.toString(),
              description,
              nota: decodedNota,
              state,
              stateName: stateNames[state] || `State ${state}`,
              votesFor: ethers.utils.formatEther(votes.forVotes),
              votesAgainst: ethers.utils.formatEther(votes.againstVotes),
              votesAbstain: ethers.utils.formatEther(votes.abstainVotes),
              targets,
              values,
              calldatas,
              descriptionHash,
            };
          })
        );

        setProposals(enrichedProposals.filter(p => p !== null));
      } catch (err) {
        console.error("Failed to fetch DAO info:", err);
      }
    };

    fetchData();
  }, [daoAddress, refreshFlag]);

  useEffect(() => {
    const checkIfHolder = async () => {
      if (!daoAddress || !signerAddress) return;

      const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
      const registry = new ethers.Contract(DAO_REGISTRY_ADDRESS, DAO_REGISTRY_ABI, provider);
      const fractionalizer = new ethers.Contract(FRACTIONALIZER_ADDRESS, ["function fractionalTokens(uint256) view returns (address)",], provider);

      try {
        const tokenIdFromDAO = await registry.getTokenIdByGovernor(daoAddress);
        const fnftAddress = await fractionalizer.fractionalTokens(tokenIdFromDAO);
        if (fnftAddress === ethers.constants.AddressZero) return;

        const fNFT = new ethers.Contract(fnftAddress, ["function balanceOf(address) view returns (uint256)"], provider);
        const balance = await fNFT.balanceOf(signerAddress);
        setIsHolder(balance.gt(0));
      } catch (err) {
        console.error("Error checking holder status:", err);
      }
    };

    checkIfHolder();
  }, [daoAddress, signerAddress]);

  const goToNewProposal = () => {
    if (!tokenId) return alert("Token ID not found!");
    history.push(`/new-proposal/${tokenId}`);
  };

  const castVote = async (proposalId, support) => {
    if (!signer) return alert("Please connect MetaMask first.");
    try {
      const governor = new ethers.Contract(daoAddress, GOVERNOR_ABI, signer);
      const tx = await governor.castVote(proposalId, support);
      await tx.wait();
      alert("Vote submitted!");
      setRefreshFlag(prev => !prev);
    } catch (err) {
      console.error("Error voting:", err);
      alert("Failed to submit vote. If you haven't voted yet, please try again.");
    }
  };

  const executeProposal = async (proposal) => {
    if (!signer) return alert("Please connect MetaMask first.");
    try {
      const governor = new ethers.Contract(daoAddress, GOVERNOR_ABI, signer);
      const boxAddress = proposal.targets[0];
      const box = new ethers.Contract(boxAddress, ["function setNota(string newNota)"], signer);
      const encodedFunctionCall = box.interface.encodeFunctionData("setNota", [proposal.nota]);

      const tx = await governor.execute(
        [boxAddress],
        [0],
        [encodedFunctionCall],
        proposal.descriptionHash
      );

      await tx.wait();
      alert("Proposal executed successfully!");
      setRefreshFlag(prev => !prev);
    } catch (err) {
      console.error("Error executing proposal:", err);
      alert("Failed to execute proposal.");
    }
  };

  return (
    <div className="dao-interface-wrapper">
      {!isHolder && (
        <div className="blur-overlay">
          <p>You must own fNFT shares to participate in this DAO.</p>
        </div>
      )}
      <div className={`dao-interface ${!isHolder ? "blurred" : ""}`}>
        <h2>DAO Interface</h2>
        <p><strong>DAO Address:</strong> {daoAddress || "Not specified"}</p>
        <p><strong>Token ID:</strong> {tokenId || "Loading..."}</p>

        <button className="create-proposal-btn" onClick={goToNewProposal} disabled={!isHolder}>
          Create New Proposal
        </button>

        {proposals.map((proposal) => (
          <div className="proposal-card" key={proposal.id}>
            <h3>Proposal #{proposal.id}</h3>
            <p><strong>Description:</strong> {proposal.description}</p>
            {proposal.nota && <p><strong>Nota:</strong> {proposal.nota}</p>}
            <p><strong>Status:</strong> {proposal.stateName}</p>
            <p><strong>Votes For:</strong> {proposal.votesFor}</p>
            <p><strong>Votes Against:</strong> {proposal.votesAgainst}</p>
            <p><strong>Abstentions:</strong> {proposal.votesAbstain}</p>

            {proposal.state === 4 && isHolder && (
              <button onClick={() => executeProposal(proposal)}>
                Execute Proposal
              </button>
            )}

            {(proposal.state === 1 && isHolder) && (
              <div className="vote-buttons">
                <button onClick={() => castVote(proposal.id, 1)}>Vote For</button>
                <button onClick={() => castVote(proposal.id, 0)}>Vote Against</button>
                <button onClick={() => castVote(proposal.id, 2)}>Abstain</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default DAOInterface;