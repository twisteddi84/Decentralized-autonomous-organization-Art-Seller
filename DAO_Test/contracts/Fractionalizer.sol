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

        // Enviar NFT para este contrato (bloquear)
        nft.transferFrom(msg.sender, address(this), tokenId);

        // Criar novo token ERC20 (fNFT)
        FractionalToken fToken = new FractionalToken(name, symbol, totalShares, msg.sender);
        fractionalTokens[tokenId] = address(fToken);
    }

    /// Qualquer pessoa que detenha 100% dos fNFTs pode resgatar o NFT original
    function redeem(uint256 tokenId) external {
        address fTokenAddress = fractionalTokens[tokenId];
        require(fTokenAddress != address(0), "fNFT inexistente");

        FractionalToken fToken = FractionalToken(fTokenAddress);

        uint256 total = fToken.totalSupply();
        uint256 balance = fToken.balanceOf(msg.sender);

        require(balance == total, "Precisas de 100% dos fNFTs para resgatar");

        // Queimar os fNFTs (opcional: impedir duplicação)
        fToken.transferFrom(msg.sender, address(0xdead), balance);

        // Transferir o NFT de volta para o detentor das frações
        nft.transferFrom(address(this), msg.sender, tokenId);

        // Limpar mapeamento
        delete fractionalTokens[tokenId];
    }
}
