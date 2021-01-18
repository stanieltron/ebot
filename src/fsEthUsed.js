import BigNumber from "bignumber.js";

export var fsEthUsed = BigNumber(0);

export const setFsEthUsed = (n) => {
  fsEthUsed = n;
};
