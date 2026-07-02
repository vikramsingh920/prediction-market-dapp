const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("PredictionMarket", function () {
  let predictionMarket;
  let admin, alice, bob, carol;
  const ONE_ETH = ethers.parseEther("1");
  const HALF_ETH = ethers.parseEther("0.5");

  async function deployFixture() {
    [admin, alice, bob, carol] = await ethers.getSigners();
    const PredictionMarket = await ethers.getContractFactory(
      "PredictionMarket"
    );
    predictionMarket = await PredictionMarket.deploy();
    await predictionMarket.waitForDeployment();
    return predictionMarket;
  }

  async function createDefaultMarket(durationSeconds = 3600) {
    const deadline = (await time.latest()) + durationSeconds;
    await predictionMarket.createMarket(
      "Will ETH hit $5000?",
      "Yes",
      "No",
      deadline,
      "",
      ""
    );
    return deadline;
  }

  beforeEach(async function () {
    await deployFixture();
  });

  describe("createMarket", function () {
    it("allows admin to create a market", async function () {
      const deadline = await createDefaultMarket();
      const info = await predictionMarket.getMarketInfo(0);
      expect(info.question).to.equal("Will ETH hit $5000?");
      expect(info.optionA).to.equal("Yes");
      expect(info.optionB).to.equal("No");
      expect(info.deadline).to.equal(deadline);
      expect(info.isResolved).to.equal(false);
    });

    it("reverts when a non-admin tries to create a market", async function () {
      const deadline = (await time.latest()) + 3600;
      await expect(
        predictionMarket
          .connect(alice)
          .createMarket("Q", "A", "B", deadline, "", "")
      ).to.be.revertedWithCustomError(predictionMarket, "NotAdmin");
    });

    it("reverts when deadline is in the past", async function () {
      const pastDeadline = (await time.latest()) - 10;
      await expect(
        predictionMarket.createMarket("Q", "A", "B", pastDeadline, "", "")
      ).to.be.revertedWithCustomError(predictionMarket, "DeadlineInPast");
    });

    it("emits MarketCreated event", async function () {
      const deadline = (await time.latest()) + 3600;
      await expect(
        predictionMarket.createMarket("Q", "A", "B", deadline, "", "")
      )
        .to.emit(predictionMarket, "MarketCreated")
        .withArgs(0, "Q", "A", "B", deadline);
    });
  });

  describe("placeBet", function () {
    beforeEach(async function () {
      await createDefaultMarket();
    });

    it("allows betting on option A", async function () {
      await predictionMarket
        .connect(alice)
        .placeBet(0, 1, { value: ONE_ETH });
      const info = await predictionMarket.getMarketInfo(0);
      expect(info.totalBetsA).to.equal(ONE_ETH);

      const userBets = await predictionMarket.getUserBets(0, alice.address);
      expect(userBets.betA).to.equal(ONE_ETH);
    });

    it("allows betting on option B", async function () {
      await predictionMarket
        .connect(bob)
        .placeBet(0, 2, { value: HALF_ETH });
      const info = await predictionMarket.getMarketInfo(0);
      expect(info.totalBetsB).to.equal(HALF_ETH);
    });

    it("emits BetPlaced event", async function () {
      await expect(
        predictionMarket.connect(alice).placeBet(0, 1, { value: ONE_ETH })
      )
        .to.emit(predictionMarket, "BetPlaced")
        .withArgs(0, alice.address, 1, ONE_ETH);
    });

    it("reverts on zero ETH bet", async function () {
      await expect(
        predictionMarket.connect(alice).placeBet(0, 1, { value: 0 })
      ).to.be.revertedWithCustomError(predictionMarket, "ZeroBet");
    });

    it("reverts on invalid side", async function () {
      await expect(
        predictionMarket.connect(alice).placeBet(0, 3, { value: ONE_ETH })
      ).to.be.revertedWithCustomError(predictionMarket, "InvalidSide");
    });

    it("reverts when betting after the deadline", async function () {
      await time.increase(3601);
      await expect(
        predictionMarket.connect(alice).placeBet(0, 1, { value: ONE_ETH })
      ).to.be.revertedWithCustomError(predictionMarket, "BettingClosed");
    });

    it("reverts when betting on an invalid market id", async function () {
      await expect(
        predictionMarket.connect(alice).placeBet(99, 1, { value: ONE_ETH })
      ).to.be.revertedWithCustomError(predictionMarket, "InvalidMarketId");
    });

    it("accumulates multiple bets from the same user", async function () {
      await predictionMarket
        .connect(alice)
        .placeBet(0, 1, { value: HALF_ETH });
      await predictionMarket
        .connect(alice)
        .placeBet(0, 1, { value: HALF_ETH });
      const userBets = await predictionMarket.getUserBets(0, alice.address);
      expect(userBets.betA).to.equal(ONE_ETH);
    });
  });

  describe("resolveMarket", function () {
    beforeEach(async function () {
      await createDefaultMarket();
      await predictionMarket.connect(alice).placeBet(0, 1, { value: ONE_ETH });
      await predictionMarket.connect(bob).placeBet(0, 2, { value: ONE_ETH });
      await time.increase(3601);
    });

    it("allows admin to resolve the market", async function () {
      await predictionMarket.resolveMarket(0, 1);
      const info = await predictionMarket.getMarketInfo(0);
      expect(info.isResolved).to.equal(true);
      expect(info.winningSide).to.equal(1);
    });

    it("emits MarketResolved event", async function () {
      await expect(predictionMarket.resolveMarket(0, 2))
        .to.emit(predictionMarket, "MarketResolved")
        .withArgs(0, 2);
    });

    it("reverts when a non-admin tries to resolve", async function () {
      await expect(
        predictionMarket.connect(alice).resolveMarket(0, 1)
      ).to.be.revertedWithCustomError(predictionMarket, "NotAdmin");
    });

    it("reverts on invalid winning side", async function () {
      await expect(
        predictionMarket.resolveMarket(0, 0)
      ).to.be.revertedWithCustomError(predictionMarket, "InvalidSide");
    });

    it("cannot be resolved twice", async function () {
      await predictionMarket.resolveMarket(0, 1);
      await expect(
        predictionMarket.resolveMarket(0, 2)
      ).to.be.revertedWithCustomError(
        predictionMarket,
        "MarketAlreadyResolved"
      );
    });
  });

  describe("claimReward", function () {
    beforeEach(async function () {
      await createDefaultMarket();
      // Alice bets 1 ETH on A, Bob bets 1 ETH on A, Carol bets 2 ETH on B
      await predictionMarket.connect(alice).placeBet(0, 1, { value: ONE_ETH });
      await predictionMarket.connect(bob).placeBet(0, 1, { value: ONE_ETH });
      await predictionMarket
        .connect(carol)
        .placeBet(0, 2, { value: ethers.parseEther("2") });
      await time.increase(3601);
    });

    it("calculates and pays out rewards proportionally when A wins", async function () {
      await predictionMarket.resolveMarket(0, 1);

      // Total pool = 4 ETH, winning pool (A) = 2 ETH
      // Alice's share: 1/2 of winning pool -> 1/2 * 4 ETH = 2 ETH
      const balanceBefore = await ethers.provider.getBalance(alice.address);
      const tx = await predictionMarket.connect(alice).claimReward(0);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      const balanceAfter = await ethers.provider.getBalance(alice.address);

      const expectedReward = ethers.parseEther("2");
      expect(balanceAfter - balanceBefore + gasUsed).to.equal(expectedReward);
    });

    it("emits RewardClaimed event", async function () {
      await predictionMarket.resolveMarket(0, 1);
      await expect(predictionMarket.connect(alice).claimReward(0))
        .to.emit(predictionMarket, "RewardClaimed")
        .withArgs(0, alice.address, ethers.parseEther("2"));
    });

    it("reverts if market is not resolved yet", async function () {
      await expect(
        predictionMarket.connect(alice).claimReward(0)
      ).to.be.revertedWithCustomError(predictionMarket, "MarketNotResolved");
    });

    it("reverts on double claim", async function () {
      await predictionMarket.resolveMarket(0, 1);
      await predictionMarket.connect(alice).claimReward(0);
      await expect(
        predictionMarket.connect(alice).claimReward(0)
      ).to.be.revertedWithCustomError(predictionMarket, "AlreadyClaimed");
    });

    it("reverts when a losing bettor tries to claim", async function () {
      await predictionMarket.resolveMarket(0, 1); // A wins, Carol bet on B
      await expect(
        predictionMarket.connect(carol).claimReward(0)
      ).to.be.revertedWithCustomError(predictionMarket, "NothingToClaim");
    });

    it("reverts when a non-bettor tries to claim", async function () {
      await predictionMarket.resolveMarket(0, 1);
      const [, , , , dave] = await ethers.getSigners();
      await expect(
        predictionMarket.connect(dave).claimReward(0)
      ).to.be.revertedWithCustomError(predictionMarket, "NothingToClaim");
    });
  });

  describe("view functions", function () {
    it("returns correct market count", async function () {
      expect(await predictionMarket.getMarketCount()).to.equal(0);
      await createDefaultMarket();
      expect(await predictionMarket.getMarketCount()).to.equal(1);
    });

    it("reverts getMarketInfo for invalid id", async function () {
      await expect(
        predictionMarket.getMarketInfo(0)
      ).to.be.revertedWithCustomError(predictionMarket, "InvalidMarketId");
    });

    it("previews claimable reward correctly via getClaimableReward", async function () {
      await createDefaultMarket();
      await predictionMarket.connect(alice).placeBet(0, 1, { value: ONE_ETH });
      await predictionMarket.connect(bob).placeBet(0, 2, { value: ONE_ETH });
      await time.increase(3601);
      await predictionMarket.resolveMarket(0, 1);

      const preview = await predictionMarket.getClaimableReward(
        0,
        alice.address
      );
      expect(preview).to.equal(ethers.parseEther("2"));
    });
  });
});
