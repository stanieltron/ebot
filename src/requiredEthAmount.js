import BigNumber from "bignumber.js";
export var requiredEthAmount = BigNumber(0);

export const setRequiredEthAmount = (n) => {
  requiredEthAmount = n;
};
