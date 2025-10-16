import React, { useState } from "react";

function Card({ data }) {
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  const imageUrl = data.image?.startsWith("ipfs://")
    ? data.image.replace("ipfs://", "https://ipfs.io/ipfs/")
    : data.image;

  return (
    <div
      className="card"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <img
        src={imageUrl}
        alt={data.name}
        className={isHovered ? "hovered nft-image" : "nft-image"}
      />

      {isHovered && (
        <div className="overlay-text">
          <h4 className="card-title">{data.name}</h4>
          <p className="card-artist">{data.artist}</p>
        </div>
      )}
    </div>
  );
}

export default Card;
