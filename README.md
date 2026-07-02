[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/4wCuUfX4)
# Week 2: Build a Prediction Market (Mini Polymarket)

Welcome to Week 2! You've spent Week 0 and Week 1 learning the fundamentals of blockchain and writing your first smart contracts. Now it's time for your **first real dApp project**  a fully functional, on-chain **Prediction Market**.

Prediction markets are one of the most fascinating and economically significant applications of blockchain technology. They allow anyone to bet on the outcome of real world events using cryptocurrency with no middleman, no censorship, and transparent on-chain resolution. Think **Polymarket**, but built by you, from scratch.

---

## 🎯 Learning Objectives

By completing this project, you will have hands on experience with:

- Writing smart contracts that **hold and transfer real value** (ETH)
- Implementing **access control** patterns (`onlyAdmin` modifiers)
- Using **Solidity events** to communicate with the frontend
- Connecting a smart contract to a **React/Next.js frontend** using Wagmi or Ethers.js
- **Deploying to a live testnet** (Sepolia) and interacting with your contract using MetaMask
- Understanding how **prediction/betting logic** and **reward distribution** work on-chain

---

## 🔍 What is a Prediction Market?

A prediction market is a platform where users bet on the outcome of a future event. The core mechanics are:

1. **Market Creation:** An admin creates a question with two sides — e.g., *"Will BTC cross $150k by Dec 2026? Yes / No"*
2. **Betting Phase:** Users place bets (in ETH or tokens) on one of the two outcomes.
3. **Resolution:** Once the real-world event concludes, an admin (or oracle) resolves the market by declaring the winning outcome.
4. **Payout:** Winners claim their share of the losing side's pool, proportional to their bet size.

This is the exact same model used by [Polymarket](https://polymarket.com/) — a platform processing hundreds of millions of dollars in volume.

---

## 🏗️ Tech Stack

| Tool | Purpose |
|---|---|
| **Solidity** | Smart contract language |
| **Hardhat** | Local dev environment, testing, deployment |
| **React / Next.js** | Frontend UI |
| **Wagmi + Viem** or **Ethers.js** | Wallet connection & contract interaction |
| **Sepolia Testnet** | Live test network (free test ETH) |
| **MetaMask** | User wallet for transactions |

> **Get free Sepolia ETH:** [Alchemy Sepolia Faucet](https://sepoliafaucet.com/) | [Infura Faucet](https://www.infura.io/faucet/sepolia)

---

## 📐 Project Levels

This project has three levels of difficulty. **Every student should attempt Level 1.** Level 2 and Level 3 are for stronger teams and carry bonus points.

---

## ⭐ Level 1 — Prediction Market Lite (Recommended)
**Difficulty: 7/10**

This is the baseline project. Build a working prediction market where an admin creates a question, users bet with test ETH, and winners can claim rewards.

### Core Features

#### 1. Smart Contract (`PredictionMarket.sol`)
Your contract must implement the following:

**State Management:**
- A `Market` struct storing: question string, two option labels, deadline, total bets per side, resolution status, and winning side.
- A mapping from user address → their bet amount on each side.
- An `admin` address with a modifier to restrict privileged functions.

**Functions to Implement:**
- `createMarket(string question, string optionA, string optionB, uint256 deadline)` — Admin only. Creates a new prediction market.
- `placeBet(uint256 side)` — Payable. Users call this with ETH to bet on side 0 (Yes) or side 1 (No).
- `resolveMarket(uint256 winningSide)` — Admin only. Closes the market and declares the winner.
- `claimReward()` — Winners call this to withdraw their proportional share of the total pot.
- `getMarketInfo()` — View function returning current market state (for the frontend).

**Events to Emit:**
- `BetPlaced(address indexed user, uint256 side, uint256 amount)`
- `MarketResolved(uint256 winningSide)`
- `RewardClaimed(address indexed user, uint256 amount)`

**Security Checks (Mandatory):**
- Reject bets after the deadline has passed.
- Prevent double-claiming (use a `hasClaimed` mapping).
- Reject bets of zero ETH.
- Only allow resolution once (`isResolved` boolean flag).
- Follow **Checks-Effects-Interactions** pattern when sending ETH to prevent reentrancy.

#### 2. Frontend (`React / Next.js`)
Your frontend must include:

- **Wallet Connection Button** — Connect MetaMask using Wagmi or Ethers.js.
- **Market Display** — Show the question, both options, current bet totals on each side, and the deadline countdown.
- **Bet Interface** — Input to enter an ETH amount and two buttons: one for each outcome. Display the user's current bet.
- **Admin Panel** (shown only to the admin address):
  - Create Market form (question, options, deadline).
  - Resolve Market button with a dropdown to select the winner.
- **Claim Rewards** — If the market is resolved and the connected user is a winner, show a "Claim Reward" button.
- **Transaction Feedback** — Show loading states and success/failure messages for all transactions.

#### 3. Deployment & Submission
- Deploy the contract on **Sepolia Testnet**.
- Host the frontend (Vercel, Netlify, or even localhost is fine).
- The market should have **at least one live question** that a reviewer can see and bet on (or see resolved).

### Reward Distribution Formula

```
userReward = (userBetOnWinningSide / totalBetsOnWinningSide) * totalPot
```

Where `totalPot = totalBetsOnSide0 + totalBetsOnSide1`. This is the core economic logic of the contract. Implement this carefully using integer arithmetic in Solidity (avoid floating points).

### Sample Contract Skeleton

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract PredictionMarket {

    address public admin;
    
    struct Market {
        string question;
        string optionA;       // "Yes"
        string optionB;       // "No"
        uint256 deadline;
        uint256 totalBetsA;
        uint256 totalBetsB;
        bool isResolved;
        uint256 winningSide;  // 0 = A wins, 1 = B wins
    }

    Market public market;
    
    mapping(address => uint256) public betsOnA;
    mapping(address => uint256) public betsOnB;
    mapping(address => bool) public hasClaimed;

    event BetPlaced(address indexed user, uint256 side, uint256 amount);
    event MarketResolved(uint256 winningSide);
    event RewardClaimed(address indexed user, uint256 amount);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function createMarket(
        string memory _question,
        string memory _optionA,
        string memory _optionB,
        uint256 _deadline
    ) external onlyAdmin {
        // TODO: Initialize market struct
    }

    function placeBet(uint256 side) external payable {
        // TODO: Validate deadline, msg.value > 0, then record bet
    }

    function resolveMarket(uint256 winningSide) external onlyAdmin {
        // TODO: Set resolution, emit event
    }

    function claimReward() external {
        // TODO: Calculate and send proportional reward using Checks-Effects-Interactions
    }

    function getMarketInfo() external view returns (Market memory) {
        return market;
    }
}
```

---

## 🔥 Level 2 — Multi-Market + ERC20 Token Betting
**Difficulty: 8/10**

Extend your Level 1 project by adding ERC20 token support, multiple simultaneous markets, and a global leaderboard.

### Additional Features

#### ERC20 Prediction Token (`PredictToken.sol`)
- Create a custom ERC20 token (e.g., `PREDICT`) using OpenZeppelin's `ERC20` base contract.
- Admin can mint tokens to new users (for testing) via a `faucet()` function.
- All bets use `PREDICT` tokens instead of raw ETH.
- Contract uses `transferFrom` to pull tokens from users (requires frontend `approve()` call first).

#### Multiple Markets (`MarketFactory.sol`)
- A factory contract that creates and tracks multiple `PredictionMarket` instances.
- Each market is stored in a `Market[]` array with a unique `marketId`.
- Frontend shows a list of all open markets.
- Users can browse and bet on any open market.
- Markets have **categories** (e.g., `Crypto`, `Sports`, `Politics`) stored as an enum.

#### Leaderboard
- Track lifetime winnings per address using a `mapping(address => uint256) public totalWon`.
- Expose a `getTopBettors(uint256 count)` view function.
- Display a leaderboard on the frontend showing the top 10 earners.

### Key Additional Concepts
- `IERC20.transferFrom()` and the `approve` → `transferFrom` token flow.
- Factory pattern for deploying multiple contracts.
- Emitting structured events for frontend indexing.

---

## 💎 Level 3 — Mini Polymarket (Best Teams Only)
**Difficulty: 10/10**

This is the full vision. You're building a decentralized prediction market that rivals Polymarket in architecture. This requires significant effort but produces an impressive portfolio project.

### Additional Features

#### Automated Market Maker (AMM) for Dynamic Odds
Instead of fixed 50/50 split, implement a **constant product market maker** for your two outcome tokens.

- Each outcome (Yes/No) is represented as a separate ERC20 token.
- The AMM maintains a liquidity pool: `reserve_yes * reserve_no = k`.
- As more people buy "Yes" tokens, the price of "Yes" goes up and "No" becomes cheaper — reflecting the market's consensus probability.
- Users can **trade** outcome tokens at any time, not just place one-time bets.

```
// Simplified AMM swap formula
amountOut = (reserveOut * amountIn) / (reserveIn + amountIn)
```

#### Liquidity Providers
- Users can add liquidity to a market by depositing equal value of both outcome tokens.
- LPs receive LP tokens representing their pool share.
- LPs earn a `0.3%` fee on every swap.
- LPs can withdraw their position (liquidity + accrued fees) after market resolution.

#### Decentralized Market Creation
- **Anyone** can create a market by providing an initial liquidity deposit.
- Markets are validated via a simple governance vote or a time-locked challenge period.
- Market creators earn a `0.1%` fee on all bets for their market.

#### Oracle Integration (Optional Advanced)
- Integrate with [Chainlink Data Feeds](https://docs.chain.link/data-feeds) for automatic price-based resolution (e.g., "BTC > $150k" resolves itself when the Chainlink BTC/USD feed crosses that value).

### Architecture Overview

```
User
 │
 ├─► MarketFactory.sol  ──creates──► PredictionMarket.sol
 │                                        │
 │                                        ├── YesToken.sol (ERC20)
 │                                        ├── NoToken.sol  (ERC20)
 │                                        └── AMM.sol (liquidity pool)
 │
 ├─► LiquidityProvider ──deposits──► AMM.sol
 │
 └─► Frontend (Next.js + Wagmi)
          │
          ├── Market Browser
          ├── AMM Trading UI (buy/sell outcome tokens)
          ├── LP Dashboard
          └── Portfolio Tracker
```

---

## 🎁 Bonus Tasks (Any Level)

Complete these for extra credit:

| Bonus | Points | Description |
|---|---|---|
| **Multi-market support** | +5 pts | Support more than one market at once (even at Level 1) |
| **Countdown Timer** | +3 pts | Live countdown showing time left to bet on the frontend |
| **Share to Twitter** | +2 pts | Pre-filled tweet button: *"I just bet on X market at [your-app-link]!"* |
| **Mobile Responsive** | +3 pts | Fully responsive UI for mobile wallets (MetaMask mobile) |
| **Dark Mode** | +2 pts | Toggle between light and dark themes |
| **Unit Tests** | +5 pts | Write Hardhat tests covering: bet placement, resolution, reward claiming, edge cases |
| **Gas Optimization** | +5 pts | Use `uint128` packing, `calldata` vs `memory`, minimal storage writes — document your optimizations |
| **Subgraph Indexing** | +8 pts | Use [The Graph](https://thegraph.com/) to index your events and power a history feed |
| **Chainlink Oracle** | +10 pts | Auto-resolve markets using Chainlink price feeds |

---

## 📋 Submission Requirements

Submit a single GitHub repository containing:

```
your-prediction-market/
├── contracts/
│   ├── PredictionMarket.sol     # Main contract
│   └── (other contracts)
├── scripts/
│   └── deploy.js                # Hardhat deployment script
├── test/
│   └── PredictionMarket.test.js # Unit tests (bonus, but encouraged)
├── frontend/
│   ├── (React/Next.js app)
│   └── ...
├── demo.txt                     # Video link + deployed contract address
└── README.md                    # Setup instructions
```

### `demo.txt` Format

```text
Contract Address: 0x...  (Sepolia Testnet)
Network: Sepolia
Demo Video: [YouTube / Drive Link]
Frontend: [Vercel / Netlify / localhost link]
Level Attempted: Level 1 / Level 2 / Level 3
Bonus Tasks Completed: [list them]
```

### 📹 Demo Video — Mandatory Submission

Every submission **must** include a demo video. This is not optional.

Record a **3–5 minute** screen recording showing:

1. The deployed contract address on [Sepolia Etherscan](https://sepolia.etherscan.io/).
2. Connecting a MetaMask wallet to your frontend.
3. Placing a bet (show the MetaMask transaction popup).
4. Admin resolving the market.
5. Claiming a reward (show the ETH arriving in the wallet).
6. A brief walkthrough of your smart contract code.

Upload it to **YouTube (unlisted)** or **Google Drive (anyone with link can view)** and paste the link in `demo.txt`.

> ⚠️ **Submissions without a demo video will not be evaluated.**

---

## ⚠️ Common Mistakes to Avoid

- **Integer Overflow in Reward Math** — Solidity 0.8+ has overflow protection, but double-check your division doesn't lose precision. Multiply before dividing: `(bet * totalPot) / totalOnWinningSide`.
- **Reentrancy on claimReward** — Always mark `hasClaimed[msg.sender] = true` *before* calling `payable(msg.sender).transfer(reward)`.
- **Not emitting events** — The frontend listens to events. If you don't emit them, the UI won't update reactively.
- **Hardcoded admin in frontend** — Use `contract.admin()` to fetch the admin address dynamically; don't hardcode it.
- **Forgetting to handle the "no bets on winning side" edge case** — What happens if everyone bet on the same side and won? Handle the full pot withdrawal gracefully.

---

## 📚 Recommended Resources

### Smart Contract Development
- **[Solidity by Example — Crowdfund](https://solidity-by-example.org/app/crowd-fund/)**: Excellent reference for payable + mapping + claim patterns — very similar to your project.
- **[OpenZeppelin ERC20](https://docs.openzeppelin.com/contracts/4.x/erc20)**: Official docs for the ERC20 base contract (Level 2+).
- **[Hardhat Docs](https://hardhat.org/hardhat-runner/docs/getting-started)**: Getting started, testing, and deploying on testnets.
- **[Solidity Security Patterns](https://github.com/fravoll/solidity-patterns)**: CEI pattern, pull-over-push, and other patterns you'll need.

### Frontend & Web3
- **[Wagmi Docs](https://wagmi.sh/react/getting-started)**: Easiest way to connect wallets and call contracts from React.
- **[Ethers.js Docs](https://docs.ethers.org/v6/)**: Alternative to Wagmi; more low-level control.
- **[RainbowKit](https://www.rainbowkit.com/)**: Drop-in wallet connection UI built on top of Wagmi.

### Testnet & Tooling
- **[Alchemy Sepolia Faucet](https://sepoliafaucet.com/)**: Get free test ETH.
- **[Sepolia Etherscan](https://sepolia.etherscan.io/)**: Verify and inspect your deployed contract.
- **[Remix IDE](https://remix.ethereum.org/)**: Rapid prototyping of your contract before wiring up Hardhat.

### Inspiration & Deep Dives
- **[Polymarket](https://polymarket.com/)**: The real thing. Explore it to understand what you're building toward.
- **[How Polymarket Works](https://learn.polymarket.com/)**: Official Polymarket LEARN hub — how markets are created, traded, and resolved.
- **[Constant Product AMM Explained](https://jeiwan.net/posts/programming-defi-uniswap-1/)**: Step-by-step Uniswap V1 implementation walkthrough (the definitive AMM tutorial). For Level 3.

---

## 🛠️ Development Hints

### Setting Up Your Hardhat Project

```bash
mkdir prediction-market && cd prediction-market
npm init -y
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npx hardhat init
# Choose: "Create a JavaScript project"

# Install OpenZeppelin (for Level 2+)
npm install @openzeppelin/contracts
```

### Configuring Sepolia in `hardhat.config.js`

```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.19",
  networks: {
    sepolia: {
      url: `https://eth-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`,
      accounts: [process.env.PRIVATE_KEY],
    },
  },
};
```

> ⚠️ **Never commit your private key to GitHub.** Use a `.env` file and add it to `.gitignore`.

### Frontend: Reading Contract Data with Wagmi

```javascript
import { useReadContract } from 'wagmi';
import { abi } from './PredictionMarket.json';

const CONTRACT_ADDRESS = "0x..."; // your deployed address

function MarketInfo() {
  const { data: market } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: abi,
    functionName: 'getMarketInfo',
  });

  return <div>{market?.question}</div>;
}
```

### Frontend: Placing a Bet with Wagmi

```javascript
import { useWriteContract } from 'wagmi';
import { parseEther } from 'viem';

function PlaceBet({ side, amount }) {
  const { writeContract } = useWriteContract();

  const bet = () => writeContract({
    address: CONTRACT_ADDRESS,
    abi: abi,
    functionName: 'placeBet',
    args: [side],          // 0 = Yes, 1 = No
    value: parseEther(amount),
  });

  return <button onClick={bet}>Place Bet on {side === 0 ? "Yes" : "No"}</button>;
}
```

---

*Good luck with Week 2! Build something you'd actually want to use. The best prediction markets are the ones where the interface is so clean that the blockchain underneath is invisible to the user. Aim for that.*

*Remember: In Web3, your smart contract is your backend and your database. Make it secure. Make it right. Test on testnet first. Always.*
