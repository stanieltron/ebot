import BigNumber from "bignumber.js";
export var maxGassAffordable = BigNumber(0);

export const setMaxGassAffordable = (n) => {
  maxGassAffordable = n;
};
