// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Poll.sol";

contract PollFactory {
    /// @notice Minimum ETH required to create a poll (demo ETH)
    uint256 public immutable pollCreationFee;

    /// @notice List of all deployed polls
    address[] public polls;

    /// @notice Emitted when a new poll is created
    event PollCreated(
        address indexed pollAddress,
        address indexed creator,
        string title,
        uint256 startTime,
        uint256 endTime,
        uint8 optionCount
    );

    constructor(uint256 _pollCreationFee) {
        pollCreationFee = _pollCreationFee;
    }

    /**
     * @notice Create a new poll
     * @param title Title of the poll
     * @param startTime Unix timestamp for poll start
     * @param endTime Unix timestamp for poll end
     */
    function createPoll(
        string calldata title,
        uint256 startTime,
        uint256 endTime,
        uint8 optionCount
    ) external payable returns (address) {
        require(msg.value >= pollCreationFee, "Insufficient ETH deposit");
        require(startTime < endTime, "Invalid poll time range");
        require(endTime > block.timestamp, "End time must be in the future");

        Poll poll = new Poll(
            msg.sender,
            title,
            startTime,
            endTime,
            optionCount
        );

        polls.push(address(poll));

        emit PollCreated(
            address(poll),
            msg.sender,
            title,
            startTime,
            endTime,
            optionCount
        );

        return address(poll);
    }

    /// @notice Returns total number of polls created
    function totalPolls() external view returns (uint256) {
        return polls.length;
    }
}
