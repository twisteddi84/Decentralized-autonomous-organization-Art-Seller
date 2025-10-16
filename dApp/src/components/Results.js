import React, { useEffect, useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { ethers } from "ethers";
import NFT_ABI from "../NFTabi.json";
import Card from "./Card";

const CONTRACT_ADDRESS = "0x870526b7973b56163a6997bB7C886F5E4EA53638";

function Results() {
  const location = useLocation();
  const [nfts, setNfts] = useState([]);
  const [loading, setLoading] = useState(true);

  const keyword = useMemo(() => location.state?.keyword || null, [location.state]);

  useEffect(() => {
    const loadNFTs = async () => {
      setLoading(true);
      try {
        const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
        const contract = new ethers.Contract(CONTRACT_ADDRESS, NFT_ABI, provider);

        let tokenIds = [];

        if (keyword) {
          tokenIds = await contract.getTokenIdsByKeyword(keyword);
        } else {
          const nextTokenId = await contract.nextTokenId();
          tokenIds = Array.from({ length: nextTokenId.toNumber() }, (_, i) => i);
        }

        const nftPromises = tokenIds.map(async (tokenId) => {
          try {
            const metadata = await contract.getArtMetadata(tokenId);
            return {
              tokenId: tokenId.toString(),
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
        });

        const allNFTs = (await Promise.all(nftPromises)).filter(Boolean);
        setNfts(allNFTs);
      } catch (err) {
        console.error("Failed to load NFTs", err);
      }
      setLoading(false);
    };

    loadNFTs();
  }, [keyword]);

  return (
    <div className="results">
      {loading ? (
        <p>Loading NFTs...</p>
      ) : nfts.length > 0 ? (
        nfts.map((nft) => (
          <Link to={`/details/${nft.tokenId}`} key={nft.tokenId} className="image">
            <Card data={nft} />
          </Link>
        ))
      ) : (
        <p>No NFTs found.</p>
      )}
    </div>
  );
}

export default Results;
  