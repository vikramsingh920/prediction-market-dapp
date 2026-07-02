# Foretell — Prediction Market dApp

A production-quality, fully on-chain binary prediction market built on Ethereum Sepolia. Users bet ETH on binary outcomes; winners claim proportional rewards after admin resolution. No off-chain intermediaries.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Folder Structure](#folder-structure)
3. [Prerequisites](#prerequisites)
4. [Installation](#installation)
5. [Environment Variables](#environment-variables)
6. [Running Locally](#running-locally)
7. [Deploying to Sepolia](#deploying-to-sepolia)
8. [Running Tests](#running-tests)
9. [Smart Contract Reference](#smart-contract-reference)
10. [Gas Optimizations](#gas-optimizations)
11. [Frontend Features](#frontend-features)
12. [Bonus Features](#bonus-features)

---

## Architecture Overview

```
User ──▶ React (Vite) ──▶ MetaMask / ethers.js v6
                                 │
                                 ▼
                    PredictionMarket.sol (Sepolia)
                          │
                 ┌────────┴────────┐
                 │                 │
           createMarket()     placeBet()
           resolveMarket()    claimReward()
           getMarketInfo()    getUserBets()
```

**Flow:**
1. Admin deploys `PredictionMarket.sol` — they become the permanent `admin`.
2. Admin calls `createMarket()` with a question, two options, and a deadline.
3. Any user bets ETH on Option A or B via `placeBet()` before the deadline.
4. After the deadline, admin calls `resolveMarket()` declaring the winner.
5. Winning bettors call `claimReward()` and receive their proportional share of the entire pot.

---

## Folder Structure

```
prediction-market/
├── contracts/
│   └── PredictionMarket.sol          # Main contract (Solidity 0.8.24)
├── scripts/
│   └── deploy.js                     # Hardhat deploy script (writes ABI + address to frontend)
├── test/
│   └── PredictionMarket.test.js      # Full Hardhat/Chai test suite
├── hardhat.config.js
├── package.json
├── .env.example
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    ├── .env.example
    └── src/
        ├── App.jsx                   # Root router + Toaster + ErrorBoundary
        ├── main.jsx                  # React entry point
        ├── index.css                 # Tailwind base + component layer
        ├── contracts/
        │   ├── abi/
        │   │   └── PredictionMarket.json   # ABI (auto-written by deploy script)
        │   └── address.json                # Contract address (auto-written by deploy script)
        ├── hooks/
        │   ├── useWeb3.jsx           # MetaMask connect/disconnect/events
        │   ├── useTheme.jsx          # Dark/light/system theme + localStorage
        │   ├── useMarkets.js         # Fetch all markets, refresh after tx
        │   ├── useUserMarketData.js  # User bets + claimable reward per market
        │   ├── useIsAdmin.js         # Check if connected wallet == admin
        │   ├── useCountdown.js       # Live 1s countdown from deadline
        │   └── useTransactionHistory.js  # Persist tx list in localStorage
        ├── components/
        │   ├── ui/
        │   │   ├── Button.jsx
        │   │   ├── Input.jsx
        │   │   ├── Badge.jsx
        │   │   ├── Skeleton.jsx
        │   │   └── Modal.jsx
        │   ├── Navbar.jsx            # Sticky nav with wallet menu + theme toggle
        │   ├── MarketCard.jsx        # Card in market grid (odds, timer, share)
        │   ├── BetModal.jsx          # Place bet modal (side select, amount, payout preview)
        │   ├── AdminPanel.jsx        # Create + resolve market forms (admin only)
        │   ├── ClaimRewardButton.jsx # Claim ETH reward for winning bets
        │   ├── UserBetInfo.jsx       # Show user's current bet on a market
        │   ├── OddsBar.jsx           # Polymarket-style probability bar
        │   ├── CountdownTimer.jsx    # Live d/h/m/s countdown
        │   ├── MediaDisplay.jsx      # Image / YouTube / video embed / placeholder
        │   ├── StatCards.jsx         # Summary stats (total, live, resolved, volume)
        │   ├── NetworkBanner.jsx     # Wrong-network prompt
        │   └── ErrorBoundary.jsx     # React error boundary
        ├── pages/
        │   ├── Home.jsx              # Market listing with search, filter, stats
        │   ├── MarketDetail.jsx      # Single market: odds, bet, claim, admin resolve
        │   ├── Admin.jsx             # Admin-only route
        │   ├── History.jsx           # Transaction history (localStorage)
        │   └── NotFound.jsx
        └── utils/
            ├── cn.js                 # clsx + tailwind-merge helper
            ├── format.js             # address, ETH, date, countdown, odds formatters
            └── constants.js          # Chain IDs, network params, frontend URL
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| npm | 9+ |
| MetaMask browser extension | latest |
| Sepolia ETH | via [sepoliafaucet.com](https://sepoliafaucet.com) |

---

## Installation

### 1. Clone and install contracts

```bash
git clone <your-repo>
cd prediction-market
npm install
```

### 2. Install frontend

```bash
cd frontend
npm install
```

---

## Environment Variables

### Contracts root (`/prediction-market/.env`)

Copy `.env.example` and fill in your values:

```bash
cp .env.example .env
```

```env
# Sepolia RPC URL (from Alchemy / Infura)
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY

# Deployer private key — NEVER commit this
PRIVATE_KEY=0xabc123...

# Etherscan API key for contract verification (optional)
ETHERSCAN_API_KEY=ABC123
```

### Frontend (`/prediction-market/frontend/.env`)

```bash
cp frontend/.env.example frontend/.env
```

```env
# Optional override for the contract address
VITE_CONTRACT_ADDRESS=

# Your deployed frontend URL (for Twitter share links)
VITE_DEPLOYED_URL=https://your-app.vercel.app
```

---

## Running Locally

### 1. Start a local Hardhat node

```bash
cd prediction-market
npx hardhat node
```

### 2. Deploy to local node

In a second terminal:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

The script automatically writes `frontend/src/contracts/address.json` and
`frontend/src/contracts/abi/PredictionMarket.json`.

### 3. Configure MetaMask for local node

- Network name: `Hardhat Local`
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Import one of the printed Hardhat accounts as a test wallet.

### 4. Start the frontend dev server

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Deploying to Sepolia

```bash
cd prediction-market

# Compile
npx hardhat compile

# Deploy
npx hardhat run scripts/deploy.js --network sepolia
```

The deploy script prints the contract address, writes the ABI + address JSON for the
frontend, and logs "Deployment complete."

Optionally verify on Etherscan:

```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
```

After deploying, build and host the frontend:

```bash
cd frontend
npm run build
# Upload dist/ to Vercel / Netlify / IPFS
```

---

## Running Tests

```bash
cd prediction-market
npx hardhat test
```

### Test coverage

| Category | Tests |
|----------|-------|
| `createMarket` | Admin only, deadline validation, event, market count |
| `placeBet` | Side A, Side B, zero ETH revert, invalid side, after deadline, accumulation |
| `resolveMarket` | Admin only, invalid side, cannot resolve twice, event |
| `claimReward` | Proportional payout, event, not-yet-resolved revert, double-claim, loser revert, non-bettor revert |
| View functions | `getMarketCount`, `getMarketInfo` invalid ID, `getClaimableReward` |

---

## Smart Contract Reference

### `createMarket(question, optionA, optionB, deadline, imageURL, videoURL)`

Creates a new prediction market. Admin only. `deadline` must be a future unix timestamp.
`imageURL` and `videoURL` are optional (pass `""` to omit).

### `placeBet(marketId, side)`

Place a bet. `side = 1` for Option A, `side = 2` for Option B. Send ETH as `msg.value`.
Reverts after deadline or if market is resolved.

### `resolveMarket(marketId, winningSide)`

Admin only. Set `winningSide = 1` (A wins) or `2` (B wins). Cannot be called twice.

### `claimReward(marketId)`

Claim your winnings after resolution. Reward is proportional:

```
reward = userWinningBet × totalPool / totalWinningPool
```

Uses Checks-Effects-Interactions to prevent reentrancy.

### `getMarketInfo(marketId)` → full market struct

### `getUserBets(marketId, user)` → `(betA, betB, claimed)`

### `getClaimableReward(marketId, user)` → `uint256`

Preview claimable amount without sending a transaction.

### Events

```solidity
event MarketCreated(uint256 indexed marketId, string question, string optionA, string optionB, uint64 deadline);
event BetPlaced(uint256 indexed marketId, address indexed bettor, uint8 side, uint256 amount);
event MarketResolved(uint256 indexed marketId, uint8 winningSide);
event RewardClaimed(uint256 indexed marketId, address indexed bettor, uint256 amount);
```

### Custom Errors

`NotAdmin` · `ZeroBet` · `BettingClosed` · `InvalidSide` · `MarketAlreadyResolved` ·
`MarketNotResolved` · `InvalidMarketId` · `DeadlineInPast` · `AlreadyClaimed` ·
`NothingToClaim` · `TransferFailed`

---

## Gas Optimizations

| Technique | Where applied |
|-----------|---------------|
| `immutable admin` | Admin address baked into bytecode, zero SLOAD cost |
| Custom errors | All reverts — cheaper than `require(string)` |
| `calldata` params | String function args read-only — avoids memory copy |
| Struct packing | `deadline` (uint64) + `isResolved` (bool) + `winningSide` (uint8) packed into one slot; `totalBetsA/B` as uint128 pair |
| `unchecked` math | Pool accumulation — overflow impossible in practice |
| Storage pointer | `Market storage market = markets[id]` — single SLOAD for multi-field access |
| Cache storage reads | `totalA/totalB` cached in memory before arithmetic in `claimReward` |
| `getMarketInfo` | Batches all fields in one call to minimise RPC round trips |
| Optimizer 200 runs | Hardhat `solidity.settings.optimizer.runs: 200` |

---

## Frontend Features

- **Wallet connect / disconnect** via MetaMask + ethers.js v6
- **Network detection** with auto-prompt to switch to Sepolia
- **Market dashboard** with search, filter (All / Live / Closed / Resolved), and stats
- **Bet interface** — side selector, quick amounts, estimated payout preview
- **Admin panel** — create and resolve markets; accessible only when `admin == account`
- **Claim reward** — one-click ETH withdrawal for winning bets
- **Transaction history** — persisted in `localStorage`, Etherscan links
- **Loading skeletons** for all async states
- **Toast notifications** for all user actions and errors
- **Responsive** from 320px to 1440px

---

## Bonus Features

### Countdown Timer
Live D/H/M/S countdown on every market card and detail page. Auto-disables bet
button when expired. Implemented with `useCountdown` hook that ticks every second.

### Dark Mode
System theme detection on first load, manual toggle via navbar button, animated
CSS transition, preference persisted to `localStorage` under key
`prediction-market-theme`.

### Mobile Responsive
TailwindCSS responsive grid (`sm:grid-cols-2 lg:grid-cols-3`). Navbar collapses to
hamburger at `md`. Cards, forms, and modals all stack correctly at 320px.
Mobile MetaMask supported via MetaMask's injected `window.ethereum`.

### Share to Twitter
Every market card and detail page includes a Twitter share button generating:

```
https://twitter.com/intent/tweet?text=I+just+placed+a+prediction+on+%22...%22+using+this+decentralized+prediction+market%21+https://your-app.vercel.app/market/0
```

Update `VITE_DEPLOYED_URL` in `frontend/.env` (or `src/utils/constants.js`) with
your real deployment URL.

### Multimedia Support
`createMarket` accepts optional `imageURL` and `videoURL`.

- **YouTube URL** → embedded `<iframe>` with 16:9 aspect ratio
- **Raw video URL** → native `<video>` element with controls
- **Image URL** → lazy-loaded `<img>` with error fallback
- **Neither** → placeholder div (no broken UI)

This is additive and does not affect any Level 1 functionality.
