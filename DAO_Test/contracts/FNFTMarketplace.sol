// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IFNFT {
    function transferFrom(address from, address to, uint256 tokenId) external;
    function ownerOf(uint256 tokenId) external view returns (address);
}

contract FNFTMarketplace {
    struct Listing {
        address seller;
        uint256 price; // in wei
        bool isForSale;
    }

    address public dao;
    IFNFT public fnftContract;

    mapping(uint256 => Listing) public listings;

    event Listed(uint256 indexed tokenId, address indexed seller, uint256 price);
    event Purchased(uint256 indexed tokenId, address indexed buyer, uint256 price);
    event SaleCancelled(uint256 indexed tokenId);
    event DAOUpdated(address oldDAO, address newDAO);

    error NotAuthorized(address caller);
    error NotOwner(uint256 tokenId, address caller);
    error NotForSale(uint256 tokenId);
    error IncorrectPrice(uint256 sent, uint256 expected);

    modifier onlyDAO() {
        if (msg.sender != dao) {
            revert NotAuthorized(msg.sender);
        }
        _;
    }

    constructor(address _dao, address _fnftContract) {
        dao = _dao;
        fnftContract = IFNFT(_fnftContract);
    }

    function listForSale(uint256 tokenId, uint256 price) external {
        address owner = fnftContract.ownerOf(tokenId);
        if (msg.sender != owner) {
            revert NotOwner(tokenId, msg.sender);
        }

        listings[tokenId] = Listing({
            seller: msg.sender,
            price: price,
            isForSale: true
        });

        emit Listed(tokenId, msg.sender, price);
    }

    function cancelSale(uint256 tokenId) external {
        Listing storage listing = listings[tokenId];
        if (msg.sender != listing.seller) {
            revert NotOwner(tokenId, msg.sender);
        }
        listing.isForSale = false;
        emit SaleCancelled(tokenId);
    }

    function buy(uint256 tokenId) external payable {
        Listing storage listing = listings[tokenId];
        if (!listing.isForSale) {
            revert NotForSale(tokenId);
        }
        if (msg.value != listing.price) {
            revert IncorrectPrice(msg.value, listing.price);
        }

        address seller = listing.seller;
        listing.isForSale = false;

        // Transfer funds to seller
        payable(seller).transfer(msg.value);

        // Transfer fnft to buyer
        fnftContract.transferFrom(seller, msg.sender, tokenId);

        emit Purchased(tokenId, msg.sender, msg.value);
    }

    function updateDAO(address newDAO) external onlyDAO {
        emit DAOUpdated(dao, newDAO);
        dao = newDAO;
    }

    function getListing(uint256 tokenId) external view returns (Listing memory) {
        return listings[tokenId];
    }
}
