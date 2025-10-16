import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ethers } from "ethers";
import NFT_ABI from "../NFTabi.json";
import Card from "./Card";
import { Link } from "react-router-dom";

const CONTRACT_ADDRESS = "0x870526b7973b56163a6997bB7C886F5E4EA53638";

function MyResults() {
  const location = useLocation();
  const wallet = location.state?.wallet;

  const [nfts, setNfts] = useState([]);

  useEffect(() => {
    const loadMyNFTs = async () => {
      if (!wallet?.address) {
        console.warn("No wallet address provided");
        return;
      }
      console.log("Loading NFTs for wallet:", wallet.address);
      try {
        const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
        const contract = new ethers.Contract(CONTRACT_ADDRESS, NFT_ABI, provider);

        const tokenIds = await contract.getTokensByOwner(wallet.address);

        const nftData = await Promise.all(
          tokenIds.map(async (id) => {
            try {
              const metadata = await contract.getArtMetadata(id);
              return {
                tokenId: id.toString(),
                name: metadata.name,
                artist: metadata.artist,
                year: metadata.year,
                style: metadata.style,
                location: metadata.location,
                image: metadata.image.startsWith("ipfs://")
                  ? metadata.image.replace("ipfs://", "https://ipfs.io/ipfs/")
                  : metadata.image,
              };
            } catch {
              return null;
            }
          })
        );

        setNfts(nftData.filter(Boolean));
      } catch (err) {
        console.error("Error loading user's NFTs:", err);
      }
    };

    loadMyNFTs();
  }, [wallet]);

  return (
    <div className="results">
      {nfts.length === 0 ? (
        <p>You don't own any NFTs.</p>
      ) : (
        nfts.map((nft) => (
          <Link to={`/details/${nft.tokenId}`} key={nft.tokenId} className="image">
            <Card data={nft} />
          </Link>
        ))
      )}
    </div>
  );
}

export default MyResults;
