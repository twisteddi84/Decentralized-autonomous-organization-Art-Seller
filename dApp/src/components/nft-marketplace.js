import React, { useEffect, useState } from "react";
import { ethers } from "ethers";

const NFT_MARKETPLACE_ADDRESS = "0x532802f2F9E0e3EE9d5Ba70C35E1F43C0498772D";
const NFT_CONTRACT_ADDRESS = "0x870526b7973b56163a6997bB7C886F5E4EA53638";

const NFT_ABI = [
  "function getTokensByOwner(address) view returns (uint256[])",
  "function getArtMetadata(uint256) view returns (tuple(string name, string artist, string year, string style, string location, string image))",
  "function approve(address to, uint256 tokenId) external",
  "function ownerOf(uint256 tokenId) view returns (address)"
];

const MARKETPLACE_ABI = [
  "function list(uint256 tokenId, uint256 price) external",
  "function buy(uint256 listingId) external payable",
  "function cancel(uint256 listingId) external",
  "function listings(uint256) view returns (address seller, uint256 tokenId, uint256 price)",
  "function nextListingId() view returns (uint256)"
];

function NFTMarketplacePage() {
  const [wallet, setWallet] = useState(null);
  const [signer, setSigner] = useState(null);
  const [ownedNFTs, setOwnedNFTs] = useState([]);
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      if (!window.ethereum) return alert("Install MetaMask");
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = provider.getSigner();
      const address = await signer.getAddress();
      if (!isMounted) return;
      setSigner(signer);
      setWallet(address);
      await loadNFTs(provider, address);
    };

    init();
    return () => {
      isMounted = false;
    };
  }, []);

  const loadNFTs = async (provider, userAddress) => {
    await Promise.all([
      fetchOwnedNFTs(provider, userAddress),
      fetchListings(provider)
    ]);
  };

  const fetchOwnedNFTs = async (provider, userAddress) => {
    const nft = new ethers.Contract(NFT_CONTRACT_ADDRESS, NFT_ABI, provider);
    const ids = await nft.getTokensByOwner(userAddress);
    const tokens = [];

    for (let id of ids) {
      try {
        const metadata = await nft.getArtMetadata(id);
        tokens.push({
          tokenId: id.toString(),
          ...metadata,
          image: metadata.image.startsWith("ipfs://")
            ? metadata.image.replace("ipfs://", "https://ipfs.io/ipfs/")
            : metadata.image,
          price: ""
        });
      } catch (err) {
        console.error("Metadata error", err);
      }
    }
    setOwnedNFTs(tokens);
  };

  const fetchListings = async (provider) => {
    const contract = new ethers.Contract(NFT_MARKETPLACE_ADDRESS, MARKETPLACE_ABI, provider);
    const nextId = await contract.nextListingId();
    const items = [];

    for (let i = 0; i < nextId; i++) {
      try {
        const l = await contract.listings(i);
        if (l.price > 0) items.push({ id: i, ...l });
      } catch {}
    }

    setListings(items);
  };

  const listNFT = async (nft) => {
    try {
      if (!nft.price || isNaN(nft.price)) return alert("Enter a valid price.");
      const priceWei = ethers.utils.parseEther(nft.price);
      const nftContract = new ethers.Contract(NFT_CONTRACT_ADDRESS, NFT_ABI, signer);
      const marketplace = new ethers.Contract(NFT_MARKETPLACE_ADDRESS, MARKETPLACE_ABI, signer);

      const approvalTx = await nftContract.approve(NFT_MARKETPLACE_ADDRESS, nft.tokenId);
      await approvalTx.wait();

      const tx = await marketplace.list(nft.tokenId, priceWei);
      await tx.wait();

      setStatus("NFT listed successfully.");
      await loadNFTs(signer.provider, wallet);
    } catch (err) {
      console.error(err);
      setStatus("Listing failed.");
    }
  };

  const buyNFT = async (id, price) => {
    try {
      const marketplace = new ethers.Contract(NFT_MARKETPLACE_ADDRESS, MARKETPLACE_ABI, signer);
      const tx = await marketplace.buy(id, { value: price });
      await tx.wait();
      setStatus("Purchase successful.");
      await loadNFTs(signer.provider, wallet);
    } catch (err) {
      console.error(err);
      setStatus("Purchase failed.");
    }
  };

  const cancelListing = async (id) => {
    try {
      const contract = new ethers.Contract(NFT_MARKETPLACE_ADDRESS, MARKETPLACE_ABI, signer);
      const tx = await contract.cancel(id);
      await tx.wait();
      setStatus("Listing cancelled.");
      await loadNFTs(signer.provider, wallet);
    } catch (err) {
      console.error(err);
      setStatus("Cancel failed.");
    }
  };

  const listedTokenIds = new Set(listings.map(l => l.tokenId.toString()));

  return (
    <div style={{ background: "#fff", color: "#000", padding: "2rem", fontFamily: "Arial, sans-serif", textAlign: "center" }}>
      <h2 style={{ borderBottom: "1px solid #000", paddingBottom: "0.5rem" }}>NFT Marketplace</h2>
      <p style={{ fontStyle: "italic" }}>Wallet: {wallet}</p>

      <h3 style={{ marginTop: "2rem" }}>Your NFTs</h3>
      {ownedNFTs.filter(n => !listedTokenIds.has(n.tokenId)).map(nft => (
        <div key={nft.tokenId} style={{ background: "#eee", color: "#000", margin: "1rem auto", padding: "1rem", border: "1px solid #000", borderRadius: "10px", maxWidth: "400px" }}>
          <img src={nft.image} alt="" style={{ width: "100%", borderRadius: "8px", border: "1px solid #333" }} />
          <p><strong>{nft.name}</strong> by {nft.artist}</p>
          <input
            type="text"
            placeholder="Price in ETH"
            value={nft.price}
            onChange={(e) => setOwnedNFTs(prev => prev.map(x => x.tokenId === nft.tokenId ? { ...x, price: e.target.value } : x))}
            style={{ padding: "0.5rem", margin: "0.5rem 0", width: "80%", border: "1px solid #000", borderRadius: "4px" }}
          />
          <button onClick={() => listNFT(nft)} style={{ padding: "0.5rem 1rem", background: "#000", color: "#fff", border: "none", borderRadius: "4px" }}>List</button>
        </div>
      ))}

      <h3 style={{ marginTop: "2rem" }}>Marketplace Listings</h3>
      {listings.map(listing => (
        <div key={listing.id} style={{ background: "#f7f7f7", color: "#000", margin: "1rem auto", padding: "1rem", border: "1px solid #000", borderRadius: "10px", maxWidth: "400px" }}>
          <p><strong>Token ID:</strong> {listing.tokenId.toString()}</p>
          <p><strong>Price:</strong> {ethers.utils.formatEther(listing.price)} ETH</p>
          <p><strong>Seller:</strong> {listing.seller}</p>
          <button onClick={() => buyNFT(listing.id, listing.price)} style={{ padding: "0.5rem 1rem", background: "#000", color: "#fff", border: "none", borderRadius: "4px", margin: "0.3rem" }}>Buy</button>
          {wallet?.toLowerCase() === listing.seller.toLowerCase() && (
            <button onClick={() => cancelListing(listing.id)} style={{ padding: "0.5rem 1rem", background: "#555", color: "#fff", border: "none", borderRadius: "4px" }}>Cancel</button>
          )}
        </div>
      ))}

      {status && (
        <div
            style={{
            marginTop: "2rem",
            padding: "1rem",
            maxWidth: "400px",
            marginLeft: "auto",
            marginRight: "auto",
            background: status.startsWith("❌") || status.includes("failed") ? "#ffe6e6" : "#e6ffe6",
            color: status.startsWith("❌") || status.includes("failed") ? "#990000" : "#006600",
            border: "1px solid",
            borderColor: status.startsWith("❌") || status.includes("failed") ? "#ff0000" : "#00cc00",
            borderRadius: "5px"
            }}
        >
            {status}
        </div>
        )}

    </div>
  );
}

export default NFTMarketplacePage;
