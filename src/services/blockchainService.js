import { ethers } from 'ethers';

export const NETWORK_NAME = 'Sepolia';
export const SEPOLIA_CHAIN_ID = 11155111;
export const DEFAULT_RPC_URL = 'https://ethereum-sepolia-rpc.publicnode.com';

export function getProvider() {
  return new ethers.JsonRpcProvider(DEFAULT_RPC_URL, {
    chainId: SEPOLIA_CHAIN_ID,
    name: 'sepolia'
  });
}

export function createRandomWallet() {
  return ethers.Wallet.createRandom();
}

export function walletFromPrivateKey(privateKey) {
  return new ethers.Wallet(privateKey);
}

export function connectWallet(privateKey) {
  return new ethers.Wallet(privateKey, getProvider());
}

export async function getBalance(address) {
  const provider = getProvider();
  const balance = await provider.getBalance(address);
  return ethers.formatEther(balance);
}

export async function getGasEstimate(wallet, to, amountEth) {
  const connectedWallet = wallet.connect(getProvider());

  const tx = {
    to,
    value: ethers.parseEther(amountEth)
  };

  const gasLimit = await connectedWallet.estimateGas(tx);
  const feeData = await getProvider().getFeeData();

  return {
    gasLimit: gasLimit.toString(),
    gasPrice: feeData.gasPrice ? ethers.formatUnits(feeData.gasPrice, 'gwei') : 'N/A'
  };
}

export async function sendTransaction(wallet, to, amountEth) {
  const connectedWallet = wallet.connect(getProvider());

  return connectedWallet.sendTransaction({
    to,
    value: ethers.parseEther(amountEth)
  });
}

export function isValidAddress(address) {
  return ethers.isAddress(address);
}
