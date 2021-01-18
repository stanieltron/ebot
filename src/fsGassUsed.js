import BigNumber from "bignumber.js";
export var fsGassUsed = BigNumber(100000);

export const setFsGassUsed = (n) => {
  fsGassUsed = n;
};
