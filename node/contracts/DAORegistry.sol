// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DAORegistry {
    struct DAOInfo {
        address governor;
        address box;
    }

    mapping(uint256 => DAOInfo) public registry;
    mapping(address => uint256) public governorToTokenId; // 👈 reverse mapping
    mapping(uint256 => uint256[]) private daoProposals;

    event DAOCreated(uint256 indexed tokenId, address governor, address box);
    event ProposalAdded(uint256 indexed tokenId, uint256 proposalId);

    function registerDAO(uint256 tokenId, address governor, address box) external {
        require(governor != address(0), "Governor address cannot be zero");
        require(box != address(0), "Box address cannot be zero");
        require(registry[tokenId].governor == address(0), "DAO already registered for this token");
        require(governorToTokenId[governor] == 0, "Governor already mapped"); // optional

        registry[tokenId] = DAOInfo(governor, box);
        governorToTokenId[governor] = tokenId;

        emit DAOCreated(tokenId, governor, box);
    }

    function getDAOInfo(uint256 tokenId) external view returns (address, address) {
        DAOInfo memory info = registry[tokenId];
        return (info.governor, info.box);
    }

    function addProposal(uint256 tokenId, uint256 proposalId) external {
        require(registry[tokenId].governor != address(0), "DAO not registered");
        daoProposals[tokenId].push(proposalId);
        emit ProposalAdded(tokenId, proposalId);
    }

    function getProposals(uint256 tokenId) external view returns (uint256[] memory) {
        return daoProposals[tokenId];
    }

    /// @notice Reverse lookup: DAO governor -> tokenId
    function getTokenIdByGovernor(address governor) external view returns (uint256) {
        return governorToTokenId[governor];
    }
}
