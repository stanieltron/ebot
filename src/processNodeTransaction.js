import { getWeb3Fs, getWeb3Ws } from "./web3api.js";
import { getInFs } from "./globals/inFs.js";
import { getMaxGasTracked, setMaxGasTracked } from "./globals/maxGasTracked.js";
import BigNumber from "bignumber.js";
import { getContext } from "./globals/context.js";
import { logContext } from "./processTrade.js";
import { doFsTrade } from "./doFsTrade.js";
import { setContext } from "./globals/context.js";

//todo alter
const fsGasAmount = new BigNumber(100000);

export const processNodeTransaction = async (txHash) => {
  const web3Ws = getWeb3Ws();
  if (getInFs()) {
    const tx = await web3Ws.eth.getTransaction(txHash);
    let context = getContext();
    logContext("context for auction " + context);
    if (await checkTx(tx, context)) {
      const newGasPrice = calculateNewGasPrice(tx, context);
      console.log("DO new trade with higher gas of " + getMaxGasTracked());
      context.gasEstimation = newGasPrice;
      setContext(context);
      doFsTrade(context);
    }
  }
};

const calculateNewGasPrice = (tx, context) => {
  let diffInGas;
  if (
    new BigNumber(tx.gasPrice).isGreaterThan(
      getMaxGasTracked().times(new BigNumber(1.1))
    )
  ) {
    diffInGas = new BigNumber(tx.gasPrice)
      .plus(new BigNumber(3))
      .minus(getMaxGasTracked());
    setMaxGasTracked(new BigNumber(tx.gasPrice).plus(new BigNumber(3)));
  } else {
    diffInGas = getMaxGasTracked()
      .times(new BigNumber(1.101))
      .decimalPlaces(0)
      .minus(getMaxGasTracked());
    setMaxGasTracked(
      getMaxGasTracked().times(new BigNumber(1.101)).decimalPlaces(0)
    );
  }
  return new BigNumber(context.amount).plus(
    new BigNumber(diffInGas).times(new BigNumber(fsGasAmount))
  );
};

const checkTx = async (tx, context) => {
  const web3Fs = getWeb3Fs();
  if (tx != null && txIncludesTokenOrPool(tx, context.token)) {
    const nonce = await web3Fs.eth.getTransactionCount(tx.from);
    logTxToSameToken(tx, nonce);
    let maxGasAffordable = calculateMaxGasAffordable(context);

    if (nonce - tx.nonce < 1) {
      if (
        new BigNumber(tx.gasPrice).isGreaterThan(
          new BigNumber(getMaxGasTracked())
        ) &&
        new BigNumber(tx.gasPrice).isLessThan(
          new BigNumber(maxGasAffordable).div(new BigNumber(fsGasAmount))
        )
      ) {
        return true;
      }
    }
  }
  return false;
};

const calculateMaxGasAffordable = (context) => {
  let limit;
  const profit = context.profit;
  if (
    BigNumber(profit).isLessThan(
      BigNumber(1200000000000).times(BigNumber(100000))
    )
  ) {
    limit = BigNumber(profit);
  } else {
    if (
      BigNumber(profit)
        .div(BigNumber(2))
        .isGreaterThan(BigNumber(1200000000000).times(BigNumber(100000)))
    ) {
      limit = BigNumber(profit).div(BigNumber(2));
    } else {
      limit = BigNumber(1200000000000).times(BigNumber(100000));
    }
  }
  return limit;
};

const txIncludesTokenOrPool = (tx, token) => {
  return (
    tx.input != null &&
    (tx.input
      .toString()
      .toLowerCase()
      .includes(token.toLowerCase().substring(2)) ||
      tx.input
        .toString()
        .toLowerCase()
        .includes(token.toLowerCase().substring(2)))
  );
};

const logTxToSameToken = (tx, nonce, maxGasAffordable) => {
  const spotDate = new Date();
  const spotTime =
    spotDate.getHours() +
    ":" +
    spotDate.getMinutes() +
    ":" +
    spotDate.getSeconds() +
    ":" +
    spotDate.getMilliseconds();
  console.log(
    spotTime +
      " " +
      tx.hash +
      " " +
      nonce +
      " " +
      tx.nonce +
      " " +
      tx.gasPrice / 1000000000 +
      "     " +
      new BigNumber(fsGasAmount) +
      " " +
      new BigNumber(maxGasAffordable)
        .div(new BigNumber(fsGasAmount))
        .div(new BigNumber(1000000000)) +
      " " +
      getMaxGasTracked().div(new BigNumber(1000000000))
  );
};
