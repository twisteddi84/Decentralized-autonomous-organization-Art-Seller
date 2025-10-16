// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC721 {
    function transferFrom(address from, address to, uint256 tokenId) external;
    function ownerOf(uint256 tokenId) external view returns (address);
}

interface ICustomNFT is IERC721 {
    function getTokensByOwner(address owner) external view returns (uint256[] memory);
}

contract NFTMarketplace {
    address public immutable nftContract;

    struct Listing {
        address seller;
        uint256 tokenId;
        uint256 price; // in wei
    }

    uint256 public nextListingId;
    mapping(uint256 => Listing) public listings;

    event Listed(uint256 indexed id, address indexed seller, uint256 indexed tokenId, uint256 price);
    event Purchased(uint256 indexed id, address indexed buyer, uint256 indexed tokenId);
    event Cancelled(uint256 indexed id, address indexed seller, uint256 indexed tokenId);

    constructor(address _nftContract) {
        require(_nftContract != address(0), "NFT contract address required");
        nftContract = _nftContract;
    }

    /// @notice List an NFT from the fixed collection
    function list(uint256 tokenId, uint256 price) external {
        require(price > 0, "Price must be > 0");

        IERC721 nft = IERC721(nftContract);
        require(nft.ownerOf(tokenId) == msg.sender, "Caller is not token owner");
        nft.transferFrom(msg.sender, address(this), tokenId);

        listings[nextListingId] = Listing({
            seller: msg.sender,
            tokenId: tokenId,
            price: price
        });

        emit Listed(nextListingId, msg.sender, tokenId, price);
        nextListingId++;
    }

    /// @notice Buy a listed NFT by ID
    function buy(uint256 listingId) external payable {
        Listing memory listing = listings[listingId];
        require(listing.price > 0, "Listing does not exist");
        require(msg.value == listing.price, "Incorrect ETH sent");
        delete listings[listingId];
        payable(listing.seller).transfer(msg.value);
        IERC721(nftContract).transferFrom(address(this), msg.sender, listing.tokenId);
        emit Purchased(listingId, msg.sender, listing.tokenId);
    }

    /// @notice Cancel a listing you created
    function cancel(uint256 listingId) external {
        Listing memory listing = listings[listingId];
        require(listing.price > 0, "Listing does not exist");
        require(listing.seller == msg.sender, "Only seller can cancel");
        delete listings[listingId];
        IERC721(nftContract).transferFrom(address(this), msg.sender, listing.tokenId);

        emit Cancelled(listingId, msg.sender, listing.tokenId);
    }

    /// @notice Fetch token IDs owned by a user (from NFT contract)
    function getUserNFTs(address user) external view returns (uint256[] memory) {
        return ICustomNFT(nftContract).getTokensByOwner(user);
    }
}
