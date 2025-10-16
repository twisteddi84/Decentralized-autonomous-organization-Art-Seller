// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./NFT.sol";
import "./FractionalToken.sol";

contract Fractionalizer {
    NFTCollection public nft;
    mapping(uint256 => address) public fractionalTokens;

    constructor(address _nft) {
        nft = NFTCollection(_nft);
    }

    function fractionalize(
        uint256 tokenId,
        uint256 totalShares,
        string memory name,
        string memory symbol
    ) external {
        require(nft.ownerOf(tokenId) == msg.sender, "nao es dono do NFT");
        nft.transferFrom(msg.sender, address(this), tokenId);
        FractionalToken fToken = new FractionalToken(name, symbol, totalShares, msg.sender);
        fractionalTokens[tokenId] = address(fToken);
    }

    function redeem(uint256 tokenId) external {
        address fTokenAddress = fractionalTokens[tokenId];
        require(fTokenAddress != address(0), "fNFT inexistente");

        FractionalToken fToken = FractionalToken(fTokenAddress);

        uint256 total = fToken.totalSupply();
        uint256 balance = fToken.balanceOf(msg.sender);

        require(balance == total, "Precisas de 100% dos fNFTs para resgatar");
        fToken.transferFrom(msg.sender, address(0xdead), balance);
        nft.transferFrom(address(this), msg.sender, tokenId);
        delete fractionalTokens[tokenId];
    }
}
