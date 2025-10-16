// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Box {
    uint256 private value;
    string public nota;
    address public dao;

    event ValueChanged(uint256 newValue);
    event NotaChanged(string newNota);
    event DAOUpdated(address oldDAO, address newDAO);

    error NotAuthorized(address caller);

    constructor(address _dao) {
        dao = _dao;
    }

    modifier onlyDAO() {
        if (msg.sender != dao) {
            revert NotAuthorized(msg.sender);
        }
        _;
    }

    function store(uint256 newValue) public onlyDAO {
        value = newValue;
        emit ValueChanged(newValue);
    }

    function retrieve() public view returns (uint256) {
        return value;
    }

    function setNota(string memory newNota) public onlyDAO {
        nota = newNota;
        emit NotaChanged(newNota);
    }

    function getNota() public view returns (string memory) {
        return nota;
    }

    // Opcional: permite atualizar o DAO, útil em testes ou upgrades
    function updateDAO(address newDAO) public onlyDAO {
        emit DAOUpdated(dao, newDAO);
        dao = newDAO;
    }
}