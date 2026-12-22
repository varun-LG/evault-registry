// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Registry {
    address public immutable lawyer;
    address public immutable judge;
    enum State { Missing, Filed, Reviewed }
    mapping(bytes32 => State) public records;
    event Filed(bytes32 indexed digest);
    event Reviewed(bytes32 indexed digest);

    constructor(address reviewer) {
        require(reviewer != address(0) && reviewer != msg.sender, "Distinct roles required");
        lawyer = msg.sender;
        judge = reviewer;
    }

    function file(bytes32 digest) external {
        require(msg.sender == lawyer, "Lawyer only");
        require(records[digest] == State.Missing, "Already filed");
        records[digest] = State.Filed;
        emit Filed(digest);
    }

    function review(bytes32 digest) external {
        require(msg.sender == judge, "Judge only");
        require(records[digest] == State.Filed, "Not pending");
        records[digest] = State.Reviewed;
        emit Reviewed(digest);
    }
}
