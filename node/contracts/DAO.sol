// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/governance/Governor.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorCountingSimple.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotes.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotesQuorumFraction.sol";

contract NFTGovernance is Governor, GovernorCountingSimple, GovernorVotes, GovernorVotesQuorumFraction {
    constructor(IVotes _token)
        Governor("NFT DAO")
        GovernorVotes(_token)
        GovernorVotesQuorumFraction(20) // 20% de quórum
    {}

    function votingDelay() public pure override returns (uint256) {
        return 1; // 1 bloco
    }

    function votingPeriod() public pure override returns (uint256) {
        return 10; // ✅ apenas 10 blocos (ideal para testes)
    }

    function proposalThreshold() public pure override returns (uint256) {
        return 0; // sem limite mínimo para propor
    }
}