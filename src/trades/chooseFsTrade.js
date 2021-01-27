import BigNumber from "bignumber.js";
import {wethAddress} from "../constants.js";
import {getUniContract} from "../contracts/uniContract.js";
import {getSushiContract} from "../contracts/sushiContract.js";
import {getBalancerContract} from "../contracts/balancerContract.js";
import {sushiRouter, uniRouter} from "../constants.js";

export const chooseFsTrade = async (context) => {
  let prices = await getPrices(context);
  prices = augmentPrices(prices, context);
  logPrices(prices);
}

const augmentPrices = (prices, context) => {
  if (context.router === uniRouter) {
    prices[0] = prices[0]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
    prices[6] = prices[6]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
    prices[7] = prices[7]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
    prices[8] = prices[8]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
    prices[9] = prices[9]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
  }
  if (context.router === sushiRouter) {
    prices[2] = prices[2]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
    prices[10] = prices[10]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
    prices[11] = prices[11]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
    prices[12] = prices[12]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
  }
}

const getPrices = async (context) => {
  const token1address = wethAddress;
  const token2address = context.token;
  const otherTokenAmount = context.amount;
  const fsGasPrice = context.gasEstimation;
  const uniContract = getUniContract();
  const sushiContract = getSushiContract();
  const balancerContract = getBalancerContract();

  const uniAmount = uniContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [token1address, token2address]
    )
    .call();

  const sushiAmount = sushiContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [token1address, token2address]
    )
    .call();

  const balancerAmount2 = balancerContract.methods
    .viewSplitExactIn(
      token1address,
      token2address,
      otherTokenAmount.minus(fsGasPrice.times(150000)),
      "2"
    )
    .call();

  const balancerAmount3 = balancerContract.methods
    .viewSplitExactIn(
      token1address,
      token2address,
      otherTokenAmount.minus(fsGasPrice.times(250000)),
      "3"
    )
    .call();

  const balancerAmount4 = balancerContract.methods
    .viewSplitExactIn(
      token1address,
      token2address,
      otherTokenAmount.minus(fsGasPrice.times(350000)),
      "4"
    )
    .call();

  const balancerAmount5 = balancerContract.methods
    .viewSplitExactIn(
      token1address,
      token2address,
      otherTokenAmount.minus(fsGasPrice.times(450000)),
      "5"
    )
    .call();

  const uniAmountDAI = uniContract.methods
    .getAmountsOut(
      otherTokenAmount.minus(fsGasPrice.times(150000)),
      [
        token1address,
        daiAddress,
        token2address,
      ]
    )
    .call();

  const uniAmountUSDC = uniContract.methods
    .getAmountsOut(
      otherTokenAmount.minus(fsGasPrice.times(150000)),
      [
        token1address,
        usdcAddress,
        token2address,
      ]
    )
    .call();

  const uniAmountUSDT = uniContract.methods
    .getAmountsOut(
      otherTokenAmount.minus(fsGasPrice.times(150000)),
      [
        token1address,
        usdtAddress,
        token2address,
      ]
    )
    .call();

  const uniAmountWBTC = uniContract.methods
    .getAmountsOut(
      otherTokenAmount.minus(fsGasPrice.times(150000)),
      [
        token1address,
        wbtcAddress,
        token2address,
      ]
    )
    .call();

  const sushiAmountDAI = sushiContract.methods
    .getAmountsOut(
      otherTokenAmount.minus(fsGasPrice.times(150000)),
      [
        token1address,
        daiAddress,
        token2address,
      ]
    )
    .call();

  const sushiAmountUSDC = sushiContract.methods
    .getAmountsOut(
      otherTokenAmount.minus(fsGasPrice.times(150000)),
      [
        token1address,
        usdcAddress,
        token2address,
      ]
    )
    .call();

  const sushiAmountUSDT = sushiContract.methods
    .getAmountsOut(
      otherTokenAmount.minus(fsGasPrice.times(150000)),
      [
        token1address,
        usdtAddress,
        token2address,
      ]
    )
    .call();

  const results = await Promise.allSettled([
    uniAmount,
    sushiAmount,
    balancerAmount2,
    balancerAmount3,
    balancerAmount4,
    balancerAmount5,
    uniAmountDAI,
    uniAmountUSDC,
    uniAmountUSDT,
    uniAmountWBTC,
    sushiAmountDAI,
    sushiAmountUSDC,
    sushiAmountUSDT,
  ]);

  const returnValues = [];
  for (let i = 0; i < results.length; i++) {
    if (results[i].status === "rejected")
      returnValues[i] = new BigNumber(0);
    else {
      if (results[i].value.length > 2) {
        returnValues[i] = new BigNumber(results[i].value[2]);
      } else returnValues[i] = new BigNumber(results[i].value[1]);
    }
  }

  return returnValues;
}