// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract NFTCollection is ERC721URIStorage, Ownable {
    uint256 public nextTokenId;

    constructor() ERC721("Virtual-Art-Vault", "VAV") Ownable(msg.sender) {}

    struct ArtMetadata {
        string name;
        string artist;
        string year;
        string style;
        string location;
        string image;
    }

    mapping(uint256 => ArtMetadata) public artMetadata;
    mapping(uint256 => string[]) public tokenKeywords;

    function mint(
        address to,
        string memory name,
        string memory artist,
        string memory year,
        string memory style,
        string memory location,
        string memory image,
        string[] memory keywords
    ) public onlyOwner {
        uint256 tokenId = nextTokenId;
        _safeMint(to, tokenId);

        artMetadata[tokenId] = ArtMetadata(name, artist, year, style, location, image);
        tokenKeywords[tokenId] = keywords;

        nextTokenId++;
    }

    function getArtMetadata(uint256 tokenId) external view returns (ArtMetadata memory) {
        return artMetadata[tokenId];
    }

    function getKeywords(uint256 tokenId) external view returns (string[] memory) {
        return tokenKeywords[tokenId];
    }

    function getTokenIdsByKeyword(string memory keyword) external view returns (uint256[] memory) {
        uint256 count = 0;

        for (uint256 i = 0; i < nextTokenId; i++) {
            string[] memory keywords = tokenKeywords[i];
            for (uint256 j = 0; j < keywords.length; j++) {
                if (keccak256(bytes(keywords[j])) == keccak256(bytes(keyword))) {
                    count++;
                    break;
                }
            }
        }

        uint256[] memory matchingTokenIds = new uint256[](count);
        uint256 index = 0;

        for (uint256 i = 0; i < nextTokenId; i++) {
            string[] memory keywords = tokenKeywords[i];
            for (uint256 j = 0; j < keywords.length; j++) {
                if (keccak256(bytes(keywords[j])) == keccak256(bytes(keyword))) {
                    matchingTokenIds[index] = i;
                    index++;
                    break;
                }
            }
        }

        return matchingTokenIds;
    }

    // 🔍 New: Get all token IDs owned by a specific address
    function getTokensByOwner(address owner) external view returns (uint256[] memory) {
        uint256 count = 0;

        for (uint256 i = 0; i < nextTokenId; i++) {
            if (ownerOf(i) == owner) {
                count++;
            }
        }

        uint256[] memory ownedTokens = new uint256[](count);
        uint256 index = 0;

        for (uint256 i = 0; i < nextTokenId; i++) {
            if (ownerOf(i) == owner) {
                ownedTokens[index] = i;
                index++;
            }
        }

        return ownedTokens;
    }
}
