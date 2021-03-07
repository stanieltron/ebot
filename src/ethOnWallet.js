import BigNumber from "bignumber.js";
import {getWeb3Fs} from "./web3api.js";
import {getFsWallet} from "./wallets.js";
import {setEthOnFsWallet} from "./globals/etherOnFsWallet.js";

export const getEthOnWallet = async (walletAddress) => {
  const web3 = getWeb3Fs();
  return new BigNumber(await web3.eth.getBalance(walletAddress));
}

export const getEthOnFsWallet = async () => {
  const balance = await getEthOnWallet(getFsWallet()[0].address);
  setEthOnFsWallet(balance);
  return balance;
}

export const getEthOnBsWallet = async () => {
  return await getEthOnWallet(getBsWallet()[0].address);
}