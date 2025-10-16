import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import FRACTIONALIZER_ABI from "../FracABI.json";
import NFT_ABI from "../NFTabi.json";

const NFT_CONTRACT_ADDRESS = "0x870526b7973b56163a6997bB7C886F5E4EA53638";
const FRACTIONALIZER_ADDRESS = "0x2F54D1563963fC04770E85AF819c89Dc807f6a06";
const MARKETPLACE_ADDRESS = "0xA3f7BF5b0fa93176c260BBa57ceE85525De2BaF4";

const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function balanceOf(address) view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)"
];

const MARKETPLACE_ABI = [
  "function list(address token, uint256 amount, uint256 pricePerToken) external",
  "function buy(uint256 listingId, uint256 amount) external payable",
  "function cancel(uint256 listingId) external",
  "function listings(uint256) view returns (address seller, address token, uint256 amount, uint256 pricePerToken)",
  "function nextListingId() view returns (uint256)"
];

function MyFNFTs() {
  const [fnfts, setFnfts] = useState([]);
  const [listings, setListings] = useState([]);
  const [wallet, setWallet] = useState("");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      if (!window.ethereum) return alert("Install MetaMask");

      await window.ethereum.request({ method: "eth_requestAccounts" });
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const address = await signer.getAddress();
      setWallet(address);

      const fractionalizer = new ethers.Contract(FRACTIONALIZER_ADDRESS, FRACTIONALIZER_ABI, provider);
      const nft = new ethers.Contract(NFT_CONTRACT_ADDRESS, NFT_ABI, provider);

      const tokens = [];
      for (let i = 0; i < 200; i++) {
        try {
          const fnftAddr = await fractionalizer.fractionalTokens(i);
          if (fnftAddr === ethers.constants.AddressZero) continue;

          const fnft = new ethers.Contract(fnftAddr, ERC20_ABI, provider);
          const balance = await fnft.balanceOf(address);
          if (balance.gt(0)) {
            const [name, symbol, totalSupply] = await Promise.all([
              fnft.name(), fnft.symbol(), fnft.totalSupply()
            ]);
            const meta = await nft.getArtMetadata(i);
            const image = meta.image.startsWith("ipfs://") ? meta.image.replace("ipfs://", "https://ipfs.io/ipfs/") : meta.image;

            tokens.push({
              id: i,
              address: fnftAddr,
              name, symbol, image,
              balance,
              balanceFormatted: ethers.utils.formatEther(balance),
              totalSupply,
              pricePerToken: ""
            });
          }
        } catch {}
      }
      setFnfts(tokens);
      await fetchListings(provider);
      setLoading(false);
    };

    fetchData();
  }, []);

  const fetchListings = async (provider) => {
      const market = new ethers.Contract(MARKETPLACE_ADDRESS, MARKETPLACE_ABI, provider);
      const nextId = await market.nextListingId();
      const active = [];

      for (let i = 0; i < nextId; i++) {
        try {
          const l = await market.listings(i);
          if (l.amount.gt(0)) {
            const token = new ethers.Contract(l.token, ERC20_ABI, provider);
            const [name, symbol] = await Promise.all([token.name(), token.symbol()]);
            active.push({ id: i, ...l, name, symbol });
          }
        } catch {}
      }
      setListings(active);
    };

  const handleList = async (fnft) => {
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const amount = fnft.balance;
      const pricePerToken = ethers.utils.parseEther(fnft.pricePerToken);

      const token = new ethers.Contract(fnft.address, ERC20_ABI, signer);
      const approveTx = await token.approve(MARKETPLACE_ADDRESS, amount);
      await approveTx.wait();

      const market = new ethers.Contract(MARKETPLACE_ADDRESS, MARKETPLACE_ABI, signer);
      const tx = await market.list(fnft.address, amount, pricePerToken);
      await tx.wait();

      setStatus(`✅ Listed ${fnft.symbol} at ${fnft.pricePerToken} ETH/token`);
    } catch (err) {
      setStatus("❌ Listing failed: " + err.message);
    }
  };

  const buyTokens = async (listing) => {
    const amountStr = prompt("Enter amount to buy:");
    if (!amountStr || isNaN(amountStr)) return;

    const amount = ethers.utils.parseEther(amountStr);
    const cost = listing.pricePerToken.mul(amount).div(ethers.constants.WeiPerEther);

    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const market = new ethers.Contract(MARKETPLACE_ADDRESS, MARKETPLACE_ABI, signer);
      const tx = await market.buy(listing.id, amount, { value: cost });
      await tx.wait();
      setStatus("✅ Purchase successful.");
    } catch (err) {
      setStatus("❌ Purchase failed: " + err.message);
    }
  };

  const cancelListing = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this listing?")) return;
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const market = new ethers.Contract(MARKETPLACE_ADDRESS, MARKETPLACE_ABI, signer);
      const tx = await market.cancel(id);
      await tx.wait();

      setStatus("✅ Listing cancelled.");
      await fetchListings(provider);
    } catch (err) {
      setStatus("❌ Cancel failed: " + err.message);
    }
  };

  const updatePrice = (id, val) => {
    setFnfts(prev => prev.map(f => f.id === id ? { ...f, pricePerToken: val } : f));
  };

  const styles = {
    container: {
      fontFamily: "Arial, sans-serif",
      background: "#f9f9f9",
      minHeight: "100vh",
      padding: "2rem",
      textAlign: "center"
    },
    listSection: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "1.5rem",
      marginTop: "2rem",
      width: "100%"
    },
    card: {
      background: "#fff",
      border: "1px solid #ddd",
      borderRadius: "10px",
      padding: "1rem",
      maxWidth: "600px",
      width: "90%",
      boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
      textAlign: "left"
    },
    image: {
      width: "100%",
      borderRadius: "8px",
      marginBottom: "1rem"
    },
    input: {
      padding: "0.5rem",
      width: "100%",
      marginBottom: "1rem",
      borderRadius: "4px",
      border: "1px solid #ccc"
    },
    button: {
      padding: "0.6rem 1.2rem",
      background: "#111",
      color: "#fff",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer"
    },
    cancelButton: {
      background: "#c62828",
      marginLeft: "1rem"
    },
    status: {
      marginTop: "2rem",
      fontWeight: "bold"
    }
  };

  if (loading) return <div style={styles.container}>Loading fNFTs...</div>;

  return (
    <div style={styles.container}>
      <h2>Your fNFTs</h2>
      <p><strong>Wallet:</strong> {wallet}</p>

      <div style={styles.listSection}>
        {fnfts.length === 0 ? (
          <p>You don't own any fractional NFTs.</p>
        ) : (
          fnfts.map(fnft => (
            <div key={fnft.id} style={styles.card}>
              <img src={fnft.image} alt={`fNFT ${fnft.id}`} style={styles.image} />
              <h3>{fnft.name} ({fnft.symbol})</h3>
              <p><strong>You own:</strong> {fnft.balanceFormatted} tokens</p>
              <input
                type="text"
                placeholder="Price per token (ETH)"
                value={fnft.pricePerToken}
                onChange={(e) => updatePrice(fnft.id, e.target.value)}
                style={styles.input}
              />
              <button style={styles.button} onClick={() => handleList(fnft)}>List for Sale</button>
            </div>
          ))
        )}
      </div>

      <h2 style={{ marginTop: "3rem" }}>Active Listings</h2>
      <div style={styles.listSection}>
        {listings.length === 0 ? (
          <p>No active listings found.</p>
        ) : (
          listings.map(listing => (
            <div key={listing.id} style={styles.card}>
              <h4>{listing.name} ({listing.symbol})</h4>
              <p><strong>Seller:</strong> {listing.seller.slice(0, 6)}...{listing.seller.slice(-4)}</p>
              <p><strong>Amount:</strong> {ethers.utils.formatEther(listing.amount)} tokens</p>
              <p><strong>Price/token:</strong> {ethers.utils.formatEther(listing.pricePerToken)} ETH</p>
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <button style={styles.button} onClick={() => buyTokens(listing)}>Buy</button>
                {listing.seller.toLowerCase() === wallet.toLowerCase() && (
                  <button
                    style={{ ...styles.button, ...styles.cancelButton }}
                    onClick={() => cancelListing(listing.id)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {status && <p style={styles.status}>{status}</p>}
    </div>
  );
}

export default MyFNFTs;
