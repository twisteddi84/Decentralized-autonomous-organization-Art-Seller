import React, { useEffect, useState } from "react";
import { useParams, Link, useHistory } from "react-router-dom";
import { ethers, ContractFactory } from "ethers";
import NFT_ABI from "../NFTabi.json";
import FRACTIONALIZER_ABI from "../FracABI.json";
import NFT_GOV_ABI from "../DAOabi.json";
import NFT_GOV_BYTECODE from "../DAObytecode.json";
import BOX_ABI from "../BoxABI.json";
import BOX_BYTECODE from "../Boxbytecode.json";
import DAO_REGISTRY_ABI from "../DAORegistryABI.json";
import "../buttons.css";
import "../details.css";
import Cookies from "js-cookie";
import jwt from "jsonwebtoken";

const CONTRACT_ADDRESS = "0x870526b7973b56163a6997bB7C886F5E4EA53638";
const FRACTIONALIZER_ADDRESS = "0x2F54D1563963fC04770E85AF819c89Dc807f6a06";
const DAO_REGISTRY_ADDRESS = "0xA21DDc1f17dF41589BC6A5209292AED2dF61Cc94";
const OWNER_ADDRESS = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
const OWNER_PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

function Details() {
  const { search: tokenId } = useParams();
  const [nft, setNft] = useState(null);
  const [availableShares, setAvailableShares] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [wallet, setWallet] = useState(null);
  const history = useHistory();
  const [nota, setNota] = useState(null);
  const [isOwnedByPlatform, setIsOwnedByPlatform] = useState(false);
  const [ownsFNFT, setOwnsFNFT] = useState(false);

  useEffect(() => {
    const fetchNotaFromBox = async () => {
      try {
        const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
        const registry = new ethers.Contract(DAO_REGISTRY_ADDRESS, DAO_REGISTRY_ABI, provider);
        const [, boxAddress] = await registry.getDAOInfo(tokenId);
        if (boxAddress === ethers.constants.AddressZero) return;

        const box = new ethers.Contract(boxAddress, BOX_ABI, provider);
        const notaAtual = await box.getNota();
        setNota(notaAtual);
      } catch (err) {
        console.error("Erro ao buscar nota do Box:", err);
      }
    };
    if (tokenId) fetchNotaFromBox();
  }, [tokenId]);

  useEffect(() => {
    const token = Cookies.get("auth_token");
    if (token) {
      try {
        const decoded = jwt.decode(token);
        if (decoded.exp < Date.now() / 1000) {
          Cookies.remove("auth_token");
        } else {
          setWallet({ address: decoded.address });
        }
      } catch {
        Cookies.remove("auth_token");
      }
    }
  }, []);

  useEffect(() => {
    const fetchNFT = async () => {
      try {
        const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
        const contract = new ethers.Contract(CONTRACT_ADDRESS, NFT_ABI, provider);
        const metadata = await contract.getArtMetadata(tokenId);
        const ownerOnChain = await contract.ownerOf(tokenId);
        const isOwnedByPlatformOrFractionalizer = [OWNER_ADDRESS, FRACTIONALIZER_ADDRESS].some(
          (addr) => addr.toLowerCase() === ownerOnChain.toLowerCase()
        );
        setIsOwnedByPlatform(isOwnedByPlatformOrFractionalizer);
        setNft({
          name: metadata.name,
          artist: metadata.artist,
          year: metadata.year,
          style: metadata.style,
          location: metadata.location,
          image: metadata.image.startsWith("ipfs://")
            ? metadata.image.replace("ipfs://", "https://ipfs.io/ipfs/")
            : metadata.image,
        });
      } catch (err) {
        console.error("NFT load failed:", err);
      }
    };
    fetchNFT();
  }, [tokenId]);

  useEffect(() => {
    const fetchShareAndOwnership = async () => {
      try {
        const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
        const fractionalizer = new ethers.Contract(FRACTIONALIZER_ADDRESS, FRACTIONALIZER_ABI, provider);
        const fnftAddress = await fractionalizer.fractionalTokens(parseInt(tokenId));
        if (fnftAddress === ethers.constants.AddressZero) return;

        const signer = provider.getSigner();
        const userAddress = await signer.getAddress().catch(() => null);
        const fNFT = new ethers.Contract(fnftAddress, [
          "function balanceOf(address) view returns (uint256)"
        ], provider);

        const ownerBalance = await fNFT.balanceOf(OWNER_ADDRESS);
        setAvailableShares(ethers.utils.formatEther(ownerBalance));
        if (userAddress) {
          const userBalance = await fNFT.balanceOf(userAddress);
          setOwnsFNFT(userBalance.gt(0));
        }
      } catch (err) {
        console.error("Ownership/share fetch failed:", err);
      }
    };
    fetchShareAndOwnership();
  }, [tokenId, isModalOpen]);

  const handlePurchase = async (amount) => {
    try {
      if (!window.ethereum) return alert("Install MetaMask!");
      const address = await haveBeenFractionalized(tokenId);
      if (address === ethers.constants.AddressZero) {
        console.log("NFT not fractionalized, fractionalizing...");
        await handleFraction();
        const updated = await haveBeenFractionalized(tokenId);
        if (updated === ethers.constants.AddressZero) return alert("Fractionalization failed.");
        return await handlePurchase(amount); // retry
      }

      await window.ethereum.request({ method: "eth_requestAccounts" });
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const buyerSigner = provider.getSigner();
      const buyerAddress = await buyerSigner.getAddress();

      const fNFT = new ethers.Contract(address, [
        "function transfer(address to, uint256 amount) public returns (bool)",
        "function delegate(address delegatee) public"
      ], provider);

      await (await buyerSigner.sendTransaction({
        to: OWNER_ADDRESS,
        value: ethers.utils.parseEther("0.001")
      })).wait();

      const ownerSigner = new ethers.Wallet(OWNER_PRIVATE_KEY, provider);
      const fNFTWithOwner = fNFT.connect(ownerSigner);
      await (await fNFTWithOwner.transfer(buyerAddress, ethers.utils.parseEther(amount))).wait();

      const fNFTWithBuyer = fNFT.connect(buyerSigner);
      await (await fNFTWithBuyer.delegate(buyerAddress)).wait(); // ✅ delegate

      alert(`Congrats! You bought ${amount} fNFTs of ${nft.name}!`);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Purchase failed:", err);
      alert("Purchase failed.");
    }
  };

  const haveBeenFractionalized = async (tokenId) => {
    const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
    const fractionalizer = new ethers.Contract(FRACTIONALIZER_ADDRESS, FRACTIONALIZER_ABI, provider);
    return await fractionalizer.fractionalTokens(tokenId);
  };

  const getDaoContractAddress = async (tokenId) => {
    const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
    const registry = new ethers.Contract(DAO_REGISTRY_ADDRESS, DAO_REGISTRY_ABI, provider);
    const [governor, box] = await registry.getDAOInfo(tokenId);
    return { address: governor, box };
  };

  const handleDAO = async () => {
    const address = await haveBeenFractionalized(tokenId);
    if (address === ethers.constants.AddressZero) return alert("Not fractionalized.");
    const daoInfo = await getDaoContractAddress(tokenId);
    history.push("/dao?tokenaddress=" + daoInfo.address);
  };

  const handleFraction = async () => {
    try {
      const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
      const signer = new ethers.Wallet(OWNER_PRIVATE_KEY, provider);
      const nft = new ethers.Contract(CONTRACT_ADDRESS, NFT_ABI, signer);
      const fractionalizer = new ethers.Contract(FRACTIONALIZER_ADDRESS, FRACTIONALIZER_ABI, signer);
      const tokenIdNum = parseInt(tokenId);
      const shares = ethers.utils.parseEther("100");
      await (await nft.approve(FRACTIONALIZER_ADDRESS, tokenIdNum)).wait();
      await (await fractionalizer.fractionalize(tokenIdNum, shares, `fNFT-${tokenId}`, `fNFT${tokenId}`)).wait();

      const fNFTAddr = await fractionalizer.fractionalTokens(tokenIdNum);
      const GovernorFactory = new ContractFactory(NFT_GOV_ABI, NFT_GOV_BYTECODE.object, signer);
      const dao = await GovernorFactory.deploy(fNFTAddr);
      await dao.deployed();

      const BoxFactory = new ContractFactory(BOX_ABI, BOX_BYTECODE.object, signer);
      const box = await BoxFactory.deploy(dao.address);
      await box.deployed();

      const registry = new ethers.Contract(DAO_REGISTRY_ADDRESS, DAO_REGISTRY_ABI, signer);
      await (await registry.registerDAO(tokenIdNum, dao.address, box.address)).wait();
    } catch (err) {
      console.error("Fractionalization failed:", err);
      alert("Fractionalization failed");
    }
  };

  const PurchaseModal = ({ isOpen, onClose, onConfirm }) => {
    const [amount, setAmount] = useState("");
    if (!isOpen) return null;
    return (
      <div className="modalOverlay">
        <div className="modalContent styledModal">
          <h2>Buy fNFT Shares</h2>
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 10"
            className="modalInput"
          />
          <div className="modalButtons">
            <button className="modalBtn cancelBtn" onClick={onClose}>Cancel</button>
            <button className="modalBtn confirmBtn" onClick={() => onConfirm(amount)}>Confirm</button>
          </div>
        </div>
      </div>
    );
  };

  if (!nft) return <h3>Loading NFT...</h3>;

  return (
    <div className="detailsContainer">
      <img src={nft.image} alt={nft.name} className="descriptionImage" />
      <div className="descriptionText">
        <h3 className="artworkTitle">{nft.name}</h3>
        <h3 className="artistName">{nft.artist}</h3>
        <h4 className="artworkDetails">
          Located in {nft.location} and painted in {nft.year}
        </h4>
        <p className="artworkMedium"><span>Style:</span> {nft.style}</p>
        {nota && <p><strong>Nota:</strong> {nota}</p>}
        {availableShares && <p><strong>Available Shares:</strong> {availableShares}</p>}
        <Link to="/gallery"><button className="returnButton">Back to Gallery</button></Link>
        <div className="buttonGroup">
          {ownsFNFT && (
            <button onClick={handleDAO} className="sellButton">Vote!</button>
          )}
          {isOwnedByPlatform && (
            <button onClick={() => setIsModalOpen(true)} className="buyButton">Buy!</button>
          )}
        </div>
      </div>
      <PurchaseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onConfirm={handlePurchase} />
    </div>
  );
}

export default Details;
