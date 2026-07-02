// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract PredictionMarket {
    error NotAdmin();
    error ZeroBet();
    error BettingClosed();
    error InvalidSide();
    error MarketAlreadyResolved();
    error MarketNotResolved();
    error InvalidMarketId();
    error DeadlineInPast();
    error AlreadyClaimed();
    error NothingToClaim();
    error TransferFailed();
    address public immutable admin;

  
    struct Market {
        string question;
        string optionA;
        string optionB;
        string imageURL; 
        string videoURL; 
        uint64 deadline;
        bool isResolved;
        uint8 winningSide; 
        uint128 totalBetsA;
        uint128 totalBetsB;
    }


    Market[] public markets;

  
    mapping(uint256 => mapping(address => uint256)) public betsOnA;
    
    mapping(uint256 => mapping(address => uint256)) public betsOnB;
    
    mapping(uint256 => mapping(address => bool)) public hasClaimed;
    event MarketCreated(
        uint256 indexed marketId,
        string question,
        string optionA,
        string optionB,
        uint64 deadline
    );

    event BetPlaced(
        uint256 indexed marketId,
        address indexed bettor,
        uint8 side,
        uint256 amount
    );

    event MarketResolved(uint256 indexed marketId, uint8 winningSide);

    event RewardClaimed(
        uint256 indexed marketId,
        address indexed bettor,
        uint256 amount
    );


    modifier onlyAdmin() {
        if (msg.sender != admin) revert NotAdmin();
        _;
    }

    modifier validMarket(uint256 _marketId) {
        if (_marketId >= markets.length) revert InvalidMarketId();
        _;
    }

    constructor() {
        admin = msg.sender;
    }

   
    function createMarket(
        string calldata _question,
        string calldata _optionA,
        string calldata _optionB,
        uint64 _deadline,
        string calldata _imageURL,
        string calldata _videoURL
    ) external onlyAdmin {
        if (_deadline <= block.timestamp) revert DeadlineInPast();

        markets.push(
            Market({
                question: _question,
                optionA: _optionA,
                optionB: _optionB,
                imageURL: _imageURL,
                videoURL: _videoURL,
                deadline: _deadline,
                isResolved: false,
                winningSide: 0,
                totalBetsA: 0,
                totalBetsB: 0
            })
        );

        uint256 newMarketId = markets.length - 1;

        emit MarketCreated(newMarketId, _question, _optionA, _optionB, _deadline);
    }

    function resolveMarket(uint256 _marketId, uint8 _side)
        external
        onlyAdmin
        validMarket(_marketId)
    {
        if (_side != 1 && _side != 2) revert InvalidSide();

        Market storage market = markets[_marketId];

        if (market.isResolved) revert MarketAlreadyResolved();

        market.isResolved = true;
        market.winningSide = _side;

        emit MarketResolved(_marketId, _side);
    }

    function placeBet(uint256 _marketId, uint8 _side)
        external
        payable
        validMarket(_marketId)
    {
        if (msg.value == 0) revert ZeroBet();
        if (_side != 1 && _side != 2) revert InvalidSide();

        Market storage market = markets[_marketId];

        if (block.timestamp >= market.deadline) revert BettingClosed();
        if (market.isResolved) revert MarketAlreadyResolved();

        if (_side == 1) {
            betsOnA[_marketId][msg.sender] += msg.value;
           
            unchecked {
                market.totalBetsA += uint128(msg.value);
            }
        } else {
            betsOnB[_marketId][msg.sender] += msg.value;
            unchecked {
                market.totalBetsB += uint128(msg.value);
            }
        }

        emit BetPlaced(_marketId, msg.sender, _side, msg.value);
    }

    function claimReward(uint256 _marketId) external validMarket(_marketId) {
        Market storage market = markets[_marketId];

        if (!market.isResolved) revert MarketNotResolved();
        if (hasClaimed[_marketId][msg.sender]) revert AlreadyClaimed();

        uint256 userWinningBet;
        uint256 totalWinningPool;
        uint256 totalPool;

     
        uint128 totalA = market.totalBetsA;
        uint128 totalB = market.totalBetsB;

        if (market.winningSide == 1) {
            userWinningBet = betsOnA[_marketId][msg.sender];
            totalWinningPool = totalA;
            totalPool = uint256(totalA) + uint256(totalB);
        } else {
            userWinningBet = betsOnB[_marketId][msg.sender];
            totalWinningPool = totalB;
            totalPool = uint256(totalA) + uint256(totalB);
        }

        if (userWinningBet == 0) revert NothingToClaim();

        
        uint256 reward = (userWinningBet * totalPool) / totalWinningPool;


        hasClaimed[_marketId][msg.sender] = true;

    
        (bool success, ) = payable(msg.sender).call{value: reward}("");
        if (!success) revert TransferFailed();

        emit RewardClaimed(_marketId, msg.sender, reward);
    }

    function getMarketInfo(uint256 _marketId)
        external
        view
        validMarket(_marketId)
        returns (
            string memory question,
            string memory optionA,
            string memory optionB,
            string memory imageURL,
            string memory videoURL,
            uint64 deadline,
            bool isResolved,
            uint8 winningSide,
            uint128 totalBetsA,
            uint128 totalBetsB
        )
    {
        Market storage market = markets[_marketId];
        return (
            market.question,
            market.optionA,
            market.optionB,
            market.imageURL,
            market.videoURL,
            market.deadline,
            market.isResolved,
            market.winningSide,
            market.totalBetsA,
            market.totalBetsB
        );
    }

    function getMarketCount() external view returns (uint256) {
        return markets.length;
    }

  
    function getUserBets(uint256 _marketId, address _user)
        external
        view
        validMarket(_marketId)
        returns (uint256 betA, uint256 betB, bool claimed)
    {
        betA = betsOnA[_marketId][_user];
        betB = betsOnB[_marketId][_user];
        claimed = hasClaimed[_marketId][_user];
    }


    function getClaimableReward(uint256 _marketId, address _user)
        external
        view
        validMarket(_marketId)
        returns (uint256 reward)
    {
        Market storage market = markets[_marketId];
        if (!market.isResolved) return 0;
        if (hasClaimed[_marketId][_user]) return 0;

        uint128 totalA = market.totalBetsA;
        uint128 totalB = market.totalBetsB;
        uint256 totalPool = uint256(totalA) + uint256(totalB);

        uint256 userWinningBet;
        uint256 totalWinningPool;

        if (market.winningSide == 1) {
            userWinningBet = betsOnA[_marketId][_user];
            totalWinningPool = totalA;
        } else if (market.winningSide == 2) {
            userWinningBet = betsOnB[_marketId][_user];
            totalWinningPool = totalB;
        } else {
            return 0;
        }

        if (userWinningBet == 0 || totalWinningPool == 0) return 0;

        reward = (userWinningBet * totalPool) / totalWinningPool;
    }
}
