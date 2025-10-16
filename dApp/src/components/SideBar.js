import { Link, useHistory } from "react-router-dom";
import { ethers } from "ethers";
import NFT_ABI from "../NFTabi.json";

const CONTRACT_ADDRESS = "0x870526b7973b56163a6997bB7C886F5E4EA53638";

function SideBar({ handleSubmit, handleChange, wallet, handleLogout }) {
  const history = useHistory();

  const showMyNFTs = () => {
    if (!wallet) {
      alert("Wallet not connected.");
      return;
    }

    history.push({
    pathname: "/my-nfts",
    state: { wallet }, // must include address!
  });

  };

  const showAllNFTs = () => {
    history.push({
      pathname: "/gallery",
      state: { keyword: null },
    });
  };

  return (
    <div className="sideBar">
      <Link to="/gallery" id="titleWrap">
        <h1 onClick={showMyNFTs} id="title">
          Virtual <br />
          Art-Vault
        </h1>
      </Link>

      <form className="searchForm" onSubmit={handleSubmit}>
        <div className="searchContainer">
          <input
            placeholder="Keyword ex: Picasso, Modern"
            type="text"
            onChange={handleChange}
            required
          />
        </div>
        <button className="search" type="submit">
          SEARCH
        </button>
      </form>

      <div className="buttons-container">
        <button className="random" onClick={showAllNFTs}>
          SHOW ALL
        </button>

        {wallet ? (
          <>
            <button className="random" onClick={showMyNFTs}>
              MY NFTS
            </button>
            <button className="random" onClick={() => history.push("/my-fnfts")}>
              MY fNFTS
            </button>
            <button className="random" onClick={() => history.push("/marketplace")}>
              MARKETPLACE fNFTs
            </button>
            <button className="random" onClick={() => history.push("/nft-marketplace")}>
              MARKETPLACE NFTs
            </button>
            <button className="saved" onClick={handleLogout}>
              LOGOUT
            </button>
          </>
        ) : null}

        <p className="source">
          Data and images are sourced from the Art Institute of Chicago API.
        </p>
      </div>

      <a
        href="https://www.nealgarcia.com"
        target="_blank"
        rel="noreferrer"
        className="author"
      >
        &copy; Neal Garcia, 2023
      </a>
    </div>
  );
}

export default SideBar;
