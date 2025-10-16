import React, { useState, useEffect, useCallback } from "react";
import { Route, useHistory } from "react-router-dom";
import { ethers } from "ethers";
import SideBar from "./components/SideBar";
import Results from "./components/Results";
import Details from "./components/Details";
import LoginModal from "./components/LoginModal";
import Home from "./components/Home";
import MyResults from "./components/MyResults";
import MyFNFTs from "./components/myfNFTs";
import DAOInterface from "./components/DAOInterface";
import NewProposal from "./components/NewPropose";
import Marketplace from "./components/Fnft-marketplace";
import NFTMarketplace from "./components/nft-marketplace";
function App() {
  const searchTerms = [
    "Modern", "Picasso", "Contemporary", "Oil Painting", "Sculpture", "Impressionism", "Abstract",
    "Palette", "Canvas", "Watercolor", "Expressionism", "Palette Knife", "Cubism", "Easel", "Fresco",
    "Pop Art", "Graffiti", "Dadaism", "Surrealism", "Engraving", "Ink", "Chiaroscuro", "Monet",
    "Portraiture", "Gouache", "Calligraphy", "Art Nouveau", "Fauvism", "Pointillism", "Collage",
    "Renaissance", "Realism", "Still Life", "Bronze", "Marble", "Landscape", "Carving", "Mosaic",
    "Mural", "Van Gogh", "Abstract Expressionism", "Printmaking", "Pastel", "Sgraffito", "Installation",
    "Glaze", "Hue", "Mondrian", "Ceramics", "Varnish",
  ];

  const randomIndex = Math.floor(Math.random() * searchTerms.length);
  const [search, setSearch] = useState(searchTerms[randomIndex]);
  const [data, setData] = useState([]);
  const [wallet, setWallet] = useState(null);
  const history = useHistory();

  // Connect to MetaMask
  useEffect(() => {
    const connectWallet = async () => {
      if (window.ethereum) {
        try {
          const provider = new ethers.providers.Web3Provider(window.ethereum);
          await provider.send("eth_requestAccounts", []);
          const signer = provider.getSigner();
          const address = await signer.getAddress();
          setWallet({ address });
        } catch (err) {
          console.warn("User rejected MetaMask connection");
        }
      } else {
        console.warn("MetaMask not detected");
      }
    };

    connectWallet();
  }, []);

  // Fetch artworks
  const getResults = useCallback(() => {
    const url = `https://api.artic.edu/api/v1/artworks/search?q=${search}&fields=id,title,image_id,artist_title&limit=30`;
    fetch(url)
      .then((response) => response.json())
      .then((response) => setData(response.data))
      .catch((err) => console.error(err));
  }, [search]);

  useEffect(() => {
    getResults();
  }, [getResults]);

  function handleChange(event) {
    setSearch(event.target.value);
  }

  function handleSubmit(event) {
    event.preventDefault();
    history.push({
      pathname: "/gallery",
      state: { keyword: search },
    });
  }

  function randomize() {
    const index = Math.floor(Math.random() * searchTerms.length);
    const randomTerm = searchTerms[index];
    setSearch(randomTerm);
    getResults();
  }

  function handleLogout() {
    setWallet(null);
  }

  return (
    <div className="App">
      <SideBar
        handleChange={handleChange}
        handleSubmit={handleSubmit}
        search={search}
        randomize={randomize}
        wallet={wallet}
        handleLogout={handleLogout}
      />
      <Route path="/" exact component={Home} />
      <Route path="/my-nfts" component={MyResults} />
      <Route path="/my-fnfts" component={MyFNFTs} />
      <Route path="/gallery" exact render={() => <Results data={data} />} />
      <Route path="/details/:search" component={Details} />
      <Route path="/dao" component={DAOInterface} />
      <Route path="/new-proposal/:tokenId" component={NewProposal} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/nft-marketplace" component={NFTMarketplace} />
      {!wallet && <LoginModal onLogin={setWallet} />}
    </div>
  );
}

export default App;
