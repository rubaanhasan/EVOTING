import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ethers } from "ethers";

/**
 * WalletContext shape
 */
interface WalletContextType {
  address: string | null;
  signature: string | null;
  message: string | null;
  isConnected: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
}

/**
 * Create context
 */
const WalletContext = createContext<WalletContextType | undefined>(undefined);

/**
 * Provider props
 */
interface WalletProviderProps {
  children: ReactNode;
}

/**
 * WalletProvider
 *
 * Wraps the app and provides wallet authentication state.
 */
export function WalletProvider({ children }: WalletProviderProps) {
  const [address, setAddress] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const isConnected = Boolean(address && signature);

  /**
   * Connect MetaMask and sign auth message
   */
  async function connectWallet() {
    if (!(window as any).ethereum) {
      throw new Error("MetaMask not detected");
    }

    const provider = new ethers.BrowserProvider((window as any).ethereum);

    // Request wallet access
    const accounts = await provider.send("eth_requestAccounts", []);

    const signer = await provider.getSigner();
    const walletAddress = accounts[0];

    // Authentication message (can include nonce later)
    const authMessage = "Login to Secure E-Voting System";

    // Sign message
    const signedMessage = await signer.signMessage(authMessage);

    setAddress(walletAddress);
    setMessage(authMessage);
    setSignature(signedMessage);
    localStorage.setItem("walletAddress", walletAddress);
  }

  /**
   * Disconnect wallet (frontend-only)
   */
  function disconnectWallet() {
    localStorage.removeItem("walletAddress");
    setAddress(null);
    setSignature(null);
    setMessage(null);
  }

  /**
   * Clear state on MetaMask account change
   */
  useEffect(() => {
    async function reconnect() {
      const saved = localStorage.getItem("walletAddress");
      if (!saved || !(window as any).ethereum) return;

      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      if (address.toLowerCase() !== saved.toLowerCase()) return;

      const authMessage = "Login to Secure E-Voting System";
      const signedMessage = await signer.signMessage(authMessage);

      setAddress(address);
      setMessage(authMessage);
      setSignature(signedMessage);
    }

    reconnect();
    if (!(window as any).ethereum) return;

    const handleAccountsChanged = () => {
      disconnectWallet();
    };

    (window as any).ethereum.on("accountsChanged", handleAccountsChanged);

    return () => {
      (window as any).ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged,
      );
    };
  }, []);

  return (
    <WalletContext.Provider
      value={{
        address,
        signature,
        message,
        isConnected,
        connectWallet,
        disconnectWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

/**
 * Hook to use wallet context
 */
export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error("useWallet must be used inside WalletProvider");
  }
  return ctx;
}
