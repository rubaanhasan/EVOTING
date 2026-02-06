// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Poll {
    /*//////////////////////////////////////////////////////////////
                                ERRORS
    //////////////////////////////////////////////////////////////*/

    error PollNotStarted();
    error PollEnded();
    error NotPollCreator();
    error NotEligibleVoter();
    error ResultsAlreadyPublished();

    /*//////////////////////////////////////////////////////////////
                                EVENTS
    //////////////////////////////////////////////////////////////*/

    event VoteCast(bytes32 indexed nullifier, uint8 option);
    event ResultsPublished(uint256[] finalTally);

    /*//////////////////////////////////////////////////////////////
                            POLL METADATA
    //////////////////////////////////////////////////////////////*/

    address public immutable creator;
    string public title;
    uint256 public immutable startTime;
    uint256 public immutable endTime;
    uint8 public immutable optionCount;

    bool public resultsPublished;

    /*//////////////////////////////////////////////////////////////
                        ELIGIBLE VOTERS (AADHAAR)
    //////////////////////////////////////////////////////////////*/

    // hash(aadhaar + pollId) => eligible or not
    mapping(bytes32 => bool) public eligibleVoters;

    /*//////////////////////////////////////////////////////////////
                        VOTING STATE (PRIVATE)
    //////////////////////////////////////////////////////////////*/

    // nullifier => selected option (latest vote only)
    mapping(bytes32 => uint8) private latestVote;

    // nullifier => has voted
    mapping(bytes32 => bool) private hasVoted;

    // option => vote count (computed on publish)
    uint256[] private tally;

    /*//////////////////////////////////////////////////////////////
                            CONSTRUCTOR
    //////////////////////////////////////////////////////////////*/

    constructor(
        address _creator,
        string memory _title,
        uint256 _startTime,
        uint256 _endTime,
        uint8 _optionCount
    ) {
        creator = _creator;
        title = _title;
        startTime = _startTime;
        endTime = _endTime;
        optionCount = _optionCount;

        tally = new uint256[](_optionCount);
    }

    /*//////////////////////////////////////////////////////////////
                    ELIGIBLE VOTER MANAGEMENT
    //////////////////////////////////////////////////////////////*/

    /// @notice Add eligible Aadhaar voters (hashed)
    function addEligibleVoters(bytes32[] calldata aadhaarHashes) external {
        if (msg.sender != creator) revert NotPollCreator();

        for (uint256 i = 0; i < aadhaarHashes.length; i++) {
            eligibleVoters[aadhaarHashes[i]] = true;
        }
    }

    /*//////////////////////////////////////////////////////////////
                            VOTING
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Cast or update a vote
     * @param nullifier hash(aadhaar + pollId)
     * @param option numeric option (0-based)
     */
    function vote(bytes32 nullifier, uint8 option) external {
        if (block.timestamp < startTime) revert PollNotStarted();
        if (block.timestamp > endTime) revert PollEnded();
        if (!eligibleVoters[nullifier]) revert NotEligibleVoter();
        require(option < optionCount, "Invalid option");

        latestVote[nullifier] = option;
        hasVoted[nullifier] = true;

        emit VoteCast(nullifier, option);
    }

    /*//////////////////////////////////////////////////////////////
                        RESULT PUBLISHING
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Publish final results (only creator, after end)
     */
    function publishResults(bytes32[] calldata nullifiers) external {
        if (msg.sender != creator) revert NotPollCreator();
        if (block.timestamp <= endTime) revert PollEnded();
        if (resultsPublished) revert ResultsAlreadyPublished();

        // Count only latest vote per nullifier
        for (uint256 i = 0; i < nullifiers.length; i++) {
            if (hasVoted[nullifiers[i]]) {
                tally[latestVote[nullifiers[i]]]++;
            }
        }

        resultsPublished = true;
        emit ResultsPublished(tally);
    }

    /*//////////////////////////////////////////////////////////////
                        VIEW FUNCTIONS
    //////////////////////////////////////////////////////////////*/

    function getResults() external view returns (uint256[] memory) {
        require(resultsPublished, "Results not published yet");
        return tally;
    }
}
