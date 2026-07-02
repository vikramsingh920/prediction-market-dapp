import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { BrowserProvider, Contract } from "ethers";
import toast from "react-hot-toast";
import PredictionMarketAbi from "../contracts/abi/PredictionMarket.json";
import deploymentInfo from "../contracts/address.json";
import { HARDHAT_CHAIN_ID_HEX, HARDHAT_PARAMS } from "../utils/constants";

const Web3Context = createContext(null);

const CONNECTED_KEY = "prediction-market-wallet-connected";

export function Web3Provider({ children }) {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const hasMetaMask = typeof window !== "undefined" && !!window.ethereum;

  const contract = useMemo(() => {
    if (!signer) return null;
    if (
      !deploymentInfo.address ||
      deploymentInfo.address === "0x0000000000000000000000000000000000000000"
    ) {
      return null;
    }
    return new Contract(deploymentInfo.address, PredictionMarketAbi, signer);
  }, [signer]);

  const readOnlyContract = useMemo(() => {
    if (!provider) return null;
    if (
      !deploymentInfo.address ||
      deploymentInfo.address === "0x0000000000000000000000000000000000000000"
    ) {
      return null;
    }
    return new Contract(deploymentInfo.address, PredictionMarketAbi, provider);
  }, [provider]);

  const disconnect = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setAccount(null);
    setChainId(null);
    localStorage.removeItem(CONNECTED_KEY);
    toast.success("Wallet disconnected");
  }, []);

  const connect = useCallback(async () => {
    if (!hasMetaMask) {
      toast.error("MetaMask not detected. Please install it to continue.");
      return;
    }
    try {
      setIsConnecting(true);
      const browserProvider = new BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      const network = await browserProvider.getNetwork();
      const userSigner = await browserProvider.getSigner();

      setProvider(browserProvider);
      setSigner(userSigner);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
      localStorage.setItem(CONNECTED_KEY, "true");
      toast.success("Wallet connected");
    } catch (err) {
      if (err?.code === 4001) {
        toast.error("Connection request rejected");
      } else {
        toast.error(err?.message || "Failed to connect wallet");
      }
    } finally {
      setIsConnecting(false);
    }
  }, [hasMetaMask]);

  const switchToHardhat = useCallback(async () => {
    if (!hasMetaMask) return;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: HARDHAT_CHAIN_ID_HEX }],
      });
    } catch (switchError) {
      if (switchError?.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [HARDHAT_PARAMS],
          });
        } catch (addError) {
          toast.error(addError?.message || "Failed to add Hardhat network");
        }
      } else {
        toast.error(switchError?.message || "Failed to switch network");
      }
    }
  }, [hasMetaMask]);

  useEffect(() => {
    if (!hasMetaMask) return;
    const wasConnected = localStorage.getItem(CONNECTED_KEY) === "true";
    if (!wasConnected) return;

    (async () => {
      try {
        const browserProvider = new BrowserProvider(window.ethereum);
        const accounts = await browserProvider.listAccounts();
        if (accounts.length === 0) return;
        const network = await browserProvider.getNetwork();
        const userSigner = await browserProvider.getSigner();
        setProvider(browserProvider);
        setSigner(userSigner);
        setAccount(accounts[0].address);
        setChainId(Number(network.chainId));
      } catch {
        localStorage.removeItem(CONNECTED_KEY);
      }
    })();
  }, [hasMetaMask]);

 
  useEffect(() => {
    if (!hasMetaMask) return undefined;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setAccount(accounts[0]);
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [hasMetaMask, disconnect]);

  const value = {
    provider,
    signer,
    account,
    chainId,
    isConnecting,
    hasMetaMask,
    contract,
    readOnlyContract,
    connect,
    disconnect,
    switchToHardhat,
    deploymentAddress: deploymentInfo.address,
    deploymentNetwork: deploymentInfo.network,
  };

  return (
    <Web3Context.Provider value={value}>{children}</Web3Context.Provider>
  );
}

export function useWeb3() {
  const ctx = useContext(Web3Context);
  if (!ctx) throw new Error("useWeb3 must be used within a Web3Provider");
  return ctx;
}
