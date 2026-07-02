const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying PredictionMarket with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  const PredictionMarket = await hre.ethers.getContractFactory(
    "PredictionMarket"
  );
  const predictionMarket = await PredictionMarket.deploy();
  await predictionMarket.waitForDeployment();

  const contractAddress = await predictionMarket.getAddress();
  console.log("PredictionMarket deployed to:", contractAddress);

  // Write deployment info (address + ABI) for the frontend to consume.
  const artifact = await hre.artifacts.readArtifact("PredictionMarket");

  const frontendContractsDir = path.join(
    __dirname,
    "..",
    "frontend",
    "src",
    "contracts"
  );
  const frontendAbiDir = path.join(frontendContractsDir, "abi");

  if (!fs.existsSync(frontendAbiDir)) {
    fs.mkdirSync(frontendAbiDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(frontendAbiDir, "PredictionMarket.json"),
    JSON.stringify(artifact.abi, null, 2)
  );

  fs.writeFileSync(
    path.join(frontendContractsDir, "address.json"),
    JSON.stringify(
      {
        address: contractAddress,
        network: hre.network.name,
        chainId: hre.network.config.chainId || null,
      },
      null,
      2
    )
  );

  console.log("ABI and address written to frontend/src/contracts/");
  console.log("Deployment complete.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
