import BigNumber from "bignumber.js";
import {getWeb3Fs} from "./web3api.js";
import ERC20ABI from "./abi/ERC20ABI.js";
import {wethAddress} from "./constants.js";
import {TRADE_CONTRACT_ADDRESS} from "./constants.js";

let ethStatus = new BigNumber('2000000000000000000');

export const updateEthStatus = async () => {
  //todo change web3 to web3ws
  const web3 = getWeb3Fs();
  const wethContract = new web3.eth.Contract(ERC20ABI, wethAddress);
  ethStatus = new BigNumber(await wethContract.methods.balanceOf(TRADE_CONTRACT_ADDRESS).call());
}

export const getEthStatus = () => {
  return ethStatus;
}