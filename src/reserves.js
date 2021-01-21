import BigNumber from "bignumber.js";

export var reserves = [BigNumber(0), BigNumber(0)];

export const setReserves = (n, m) => {
  reserves = [m, n];
};
