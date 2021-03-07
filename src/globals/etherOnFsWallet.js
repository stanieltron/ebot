import BigNumber from "bignumber.js";

export var ethOnFsWallet = new BigNumber(0);

export const setEthOnFsWallet = (eth) => {
  ethOnFsWallet = eth;
};

export const getEthOnFsWallet = () => {
  return ethOnFsWallet;
}
