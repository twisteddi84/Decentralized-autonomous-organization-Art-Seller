import React, { useState } from "react";
import { ethers } from "ethers";
import jwt from "jwt-simple";
import Cookies from "js-cookie";
import "../index.css";

const JWT_SECRET = "project2TLD2025";

function LoginModal({ onLogin }) {
  const [isOpen, setIsOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    try {
      const wallet = new ethers.Wallet(privateKey.trim());

      if (wallet.address.toLowerCase() !== address.trim().toLowerCase()) {
        throw new Error("Address and private key do not match.");
      }
      const payload = {
        address: wallet.address,
        exp: Math.floor(Date.now() / 1000) + 60 * 60, // 1 hour
      };
      const token = jwt.encode(payload, JWT_SECRET);
      Cookies.set("auth_token", token, { expires: 1 }); // 1 day
      onLogin(wallet);
      setError("");
      setIsOpen(false);
      setAddress("");
      setPrivateKey("");
    } catch (err) {
      setError("Login failed: " + err.message);
    }
  };

  const handleMetaMaskLogin = async () => {
  try {
    if (!window.ethereum) {
      setError("MetaMask not detected.");
      return;
    }

    await window.ethereum.request({ method: "eth_requestAccounts" });
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const address = await signer.getAddress();

    const payload = {
      address,
      exp: Math.floor(Date.now() / 1000) + 60 * 60,
    };

    const token = jwt.encode(payload, JWT_SECRET);
    Cookies.set("auth_token", token, { expires: 1 });

    onLogin({ address }); // Only address (no private key stored)
    setIsOpen(false);
    setError("");
  } catch (err) {
    setError("MetaMask login failed: " + err.message);
  }
};

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="btn login-btn">
        Login with Private Key
      </button>

      {isOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2>Login</h2>
            <input
              type="text"
              placeholder="Ethereum Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <input
              type="password"
              placeholder="Private Key"
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
            />
            {error && <p className="error">{error}</p>}
            <button onClick={handleMetaMaskLogin}>Login with MetaMask</button>
            <div className="modal-buttons">
              <button onClick={handleLogin}>Login</button>
              <button onClick={() => setIsOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default LoginModal;
