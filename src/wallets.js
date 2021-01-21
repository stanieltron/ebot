import {getWeb3Bs, getWeb3Fs} from "./web3api.js";
import fs from "fs";

const passwordFs = 'bohatier';
const passwordBs = 'zemepan';

const fsWalletPath = 'wallets/wallet.json';
const bsWalletPath = 'wallets/walletbs.json';

var fsWallet;
var bsWallet;

export const initWallets = () => {
  let web3fs = getWeb3Fs();
  let web3bs = getWeb3Bs();

  let rawdata = fs.readFileSync(fsWalletPath);
  let fsKeystoreArray = JSON.parse(rawdata);
  rawdata = fs.readFileSync(bsWalletPath);
  let bsKeystoreArray = JSON.parse(rawdata);

  fsWallet = web3fs.eth.accounts.wallet.decrypt(fsKeystoreArray, passwordFs);
  bsWallet = web3bs.eth.accounts.wallet.decrypt(bsKeystoreArray, passwordBs);
}

export const getFsWallet = () => {
  if (fsWallet) {
    return fsWallet;
  } else {
    throw Error('Frontswap wallet is not initialized');
  }
}

export const getBsWallet = () => {
  if (bsWallet) {
    return bsWallet;
  } else {
    throw Error('Backswap wallet is not initialized');
  }
}