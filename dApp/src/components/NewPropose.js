// src/components/NewProposal.js
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { ethers } from "ethers";
import GOVERNOR_ABI from "../DAOabi.json";
import BOX_ABI from "../BoxABI.json";
import DAO_REGISTRY_ABI from "../DAORegistryABI.json";
import "../DAOInterface.css";

const DAO_REGISTRY_ADDRESS = "0xA21DDc1f17dF41589BC6A5209292AED2dF61Cc94";

export default function NewProposal() {
  const { tokenId: rawId } = useParams();
  const tokenId = rawId ? rawId.trim() : null; // ensure string

  const [proposalText, setProposalText] = useState("");
  const [status, setStatus] = useState("");

  const createProposal = async () => {
    console.log("▶Start createProposal");
    if (!tokenId) {
      return setStatus("Missing tokenId in URL — did you use `/new-proposal/:tokenId`?");
    }
    if (!proposalText.trim()) {
      return setStatus("Please enter proposal text.");
    }

    try {
      setStatus("Connecting to MetaMask...");
      await window.ethereum.request({ method: "eth_requestAccounts" });

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();

      console.log("Reading DAO registry...");
      const registry = new ethers.Contract(
        DAO_REGISTRY_ADDRESS,
        DAO_REGISTRY_ABI,
        provider
      );

      const [govAddr, boxAddr] = await registry.getDAOInfo(tokenId);
      if (
        !govAddr ||
        !boxAddr ||
        govAddr === ethers.constants.AddressZero ||
        boxAddr === ethers.constants.AddressZero
      ) {
        return setStatus(`No DAO found for tokenId ${tokenId}`);
      }

      const governor = new ethers.Contract(govAddr, GOVERNOR_ABI, signer);
      const box = new ethers.Contract(boxAddr, BOX_ABI, signer);

      console.log("Encoding calldata...");
      const calldata = box.interface.encodeFunctionData("setNota", [proposalText]);
      const description = `Change nota to: ${proposalText}`;

      console.log("Sending governor.propose...");
      const tx = await governor.propose(
        [boxAddr],
        [ethers.BigNumber.from(0)],
        [calldata],
        description
      );

      setStatus("Waiting for proposal tx...");
      const receipt = await tx.wait();

      console.log("Proposal TX receipt:", receipt);
      const event = receipt.events?.find(e => e.event === "ProposalCreated");
      if (!event) throw new Error("No ProposalCreated event");

      const id = event.args.proposalId.toString();
      setStatus(`Proposal #${id} created! Registering it...`);

      // register the proposal in the registry
      const regSigner = registry.connect(signer);
      const txReg = await regSigner.addProposal(tokenId, id);
      await txReg.wait();

      setStatus(`Proposal #${id} saved in registry`);
    } catch (err) {
      console.error("createProposal error:", err);
      setStatus("Proposal creation failed — check console for details");
    }
  };

  return (
    <div className="dao-interface-wrapper">
      <div className="dao-interface">
        <h2>New Proposal for Token #{tokenId || "?"}</h2>
        <textarea
          className="proposal-input"
          placeholder="Describe your proposal here..."
          value={proposalText}
          onChange={(e) => setProposalText(e.target.value)}
        />
        <button className="create-proposal-btn" onClick={createProposal}>
          Submit Proposal
        </button>
        {status && <p className="proposal-status">{status}</p>}
      </div>
    </div>
  );
}
