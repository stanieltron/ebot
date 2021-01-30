import BigNumber from "bignumber.js";

export var maxGasTracked = new BigNumber(0);

export const setMaxGasTracked = (gas) => {
  maxGasTracked = gas;
};

export const getMaxGasTracked = () => {
  return maxGasTracked;
}
