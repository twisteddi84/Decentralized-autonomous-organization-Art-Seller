// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
}

contract FractionalTokenMarketplace {
    struct Listing {
        address seller;
        address token;
        uint256 amount;          
        uint256 pricePerToken;   
    }

    uint256 public nextListingId;
    mapping(uint256 => Listing) public listings;

    event Listed(uint256 indexed id, address indexed seller, address indexed token, uint256 amount, uint256 pricePerToken);
    event Purchased(uint256 indexed id, address buyer, uint256 amount);
    event Cancelled(uint256 indexed id);

    function list(address token, uint256 amount, uint256 pricePerToken) external {
        require(amount > 0, "Amount must be > 0");
        require(pricePerToken > 0, "Price must be > 0");

        bool success = IERC20(token).transferFrom(msg.sender, address(this), amount);
        require(success, "Transfer failed");

        listings[nextListingId] = Listing({
            seller: msg.sender,
            token: token,
            amount: amount,
            pricePerToken: pricePerToken
        });

        emit Listed(nextListingId, msg.sender, token, amount, pricePerToken);
        nextListingId++;
    }

    function buy(uint256 listingId, uint256 buyAmount) external payable {
        Listing storage listing = listings[listingId];
        require(buyAmount > 0, "Amount must be > 0");
        require(buyAmount <= listing.amount, "Not enough tokens in listing");

        uint256 cost = (listing.pricePerToken * buyAmount) / 1e18;
        require(msg.value == cost, "Incorrect ETH");

        listing.amount -= buyAmount;
        if (listing.amount == 0) {
            delete listings[listingId];
        }

        payable(listing.seller).transfer(cost);

        bool success = IERC20(listing.token).transfer(msg.sender, buyAmount);
        require(success, "Token transfer failed");

        emit Purchased(listingId, msg.sender, buyAmount);
    }

    function cancel(uint256 listingId) external {
        Listing memory listing = listings[listingId];
        require(listing.seller == msg.sender, "Not your listing");

        delete listings[listingId];

        bool success = IERC20(listing.token).transfer(msg.sender, listing.amount);
        require(success, "Token refund failed");

        emit Cancelled(listingId);
    }
}
