import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import FRACTIONALIZER_ABI from "../FracABI.json";
import NFT_ABI from "../NFTabi.json";
import "../myfnfts.css";
import { Link } from "react-router-dom";

const NFT_CONTRACT_ADDRESS = "0x870526b7973b56163a6997bB7C886F5E4EA53638";
const FRACTIONALIZER_ADDRESS = "0x2F54D1563963fC04770E85AF819c89Dc807f6a06";

function MyFNFTs() {
  const [fnfts, setFnfts] = useState([]);
  const [loading, setLoading] = useState(true);

  const ERC20_ABI = [
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function balanceOf(address) view returns (uint256)",
    "function totalSupply() view returns (uint256)",
    "function approve(address spender, uint256 amount) returns (bool)"
  ];

  useEffect(() => {
    const fetchFNFTs = async () => {
      try {
        if (!window.ethereum) {
          alert("Please install MetaMask.");
          return;
        }

        await window.ethereum.request({ method: "eth_requestAccounts" });

        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        const userAddress = await signer.getAddress();

        const fractionalizer = new ethers.Contract(
          FRACTIONALIZER_ADDRESS,
          FRACTIONALIZER_ABI,
          provider
        );

        const nftContract = new ethers.Contract(
          NFT_CONTRACT_ADDRESS,
          NFT_ABI,
          provider
        );

        const maxTokenId = 200;
        const userFNFTs = [];

        for (let i = 0; i < maxTokenId; i++) {
          try {
            const fnftAddress = await fractionalizer.fractionalTokens(i);
            if (fnftAddress === ethers.constants.AddressZero) continue;

            const fnft = new ethers.Contract(fnftAddress, ERC20_ABI, provider);
            const balance = await fnft.balanceOf(userAddress);
            if (balance.gt(0)) {
              const name = await fnft.name();
              const symbol = await fnft.symbol();
              const totalSupply = await fnft.totalSupply();
              const metadata = await nftContract.getArtMetadata(i);
              const image = metadata.image.startsWith("ipfs://")
                ? metadata.image.replace("ipfs://", "https://ipfs.io/ipfs/")
                : metadata.image;

              userFNFTs.push({
                id: i,
                address: fnftAddress,
                name,
                symbol,
                image,
                balance: ethers.utils.formatEther(balance),
                balanceRaw: balance,
                totalSupplyRaw: totalSupply
              });
            }
          } catch (e) {
            continue;
          }
        }

        setFnfts(userFNFTs);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch fNFTs:", err);
        setLoading(false);
      }
    };

    fetchFNFTs();
  }, []);

  const handleRedeem = async (fnft) => {
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();

      const fToken = new ethers.Contract(fnft.address, ERC20_ABI, signer);
      const fractionalizer = new ethers.Contract(
        FRACTIONALIZER_ADDRESS,
        FRACTIONALIZER_ABI,
        signer
      );

      const approveTx = await fToken.approve(FRACTIONALIZER_ADDRESS, fnft.totalSupplyRaw);
      await approveTx.wait();
      console.log("Approved for redemption");

      const redeemTx = await fractionalizer.redeem(fnft.id);
      await redeemTx.wait();
      alert(`Successfully redeemed NFT with Token ID ${fnft.id}! Enjoy your art!`);

      setFnfts(fnfts.filter((f) => f.id !== fnft.id));
    } catch (err) {
      console.error("Redemption failed:", err);
      alert("Redemption failed. See console.");
    }
  };

  if (loading) return <div>🔄 Loading your fNFTs...</div>;

  return (
  <div className="fnftList">
    <h2>Your fNFT Holdings</h2>
    {fnfts.length === 0 ? (
      <p>You don't own any fNFTs yet.</p>
    ) : (
      <ul>
        {fnfts.map((fnft) => (
          <li key={fnft.id}>
            <Link to={`/details/${fnft.id}`} className="fnft-link">
              <div className="fnft-card">
                <img src={fnft.image} alt={`fNFT ${fnft.id}`} className="fnft-image" />
                <div className="fnft-details">
                  <p className="fnft-title">
                    <strong>{fnft.name}</strong> ({fnft.symbol}) — {fnft.balance} tokens
                  </p>
                  <p className="fnft-contract">
                    Contract: {fnft.address}
                  </p>
                  {fnft.balanceRaw.eq(fnft.totalSupplyRaw) ? (
                    <button
                      className="fnft-redeem"
                      onClick={(e) => {
                        e.preventDefault();
                        handleRedeem(fnft);
                      }}
                    >
                      Redeem NFT
                    </button>
                  ) : (
                    <em className="fnft-note">Hold all shares to redeem</em>
                  )}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    )}
  </div>
);
}

export default MyFNFTs;
