import BigNumber from "bignumber.js";
export var maxGassTracked = BigNumber(0);

export const setMaxGassTracked = (n) => {
  maxGassTracked = n;
};
