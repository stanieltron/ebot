import BigNumber from "bignumber.js";
import {daiAddress, sushiRouter, uniRouter, usdcAddress, usdtAddress, wbtcAddress, wethAddress} from "../constants.js";
import {getUniContract} from "../contracts/uniContract.js";
import {getSushiContract} from "../contracts/sushiContract.js";
import {getBalancerContract} from "../contracts/balancerContract.js";
import {getTradeByIndex} from "./fsTrades.js";
import {getContext} from "../globals/context.js";

export const chooseFsTrade = async (context) => {
  console.log('getting prices')
  let prices = await getPrices(context);
  console.log('got prices')
  prices = augmentPrices(prices, context);
  console.log('augmented prices')
  console.log('fs prices log');
  logPrices(prices);
  let bestTradeIndex = getBestTradeIndex(prices);
  if (new BigNumber(prices[bestTradeIndex]).isGreaterThan(context.minAmountOut)) {
    console.log('best price ' + prices[bestTradeIndex]);
    return getTradeByIndex(bestTradeIndex);
  }
  return null;
}

const getBestTradeIndex = (prices) => {
  let max = prices[0];
  let index = 0;
  for (let i = 0; i < prices.length; i++) {
    if (prices[i].isGreaterThan(max)) {
      max = prices[i];
      index = i;
    }
  }
  return index;
}

const logPrices = (prices) => {
  let string = '';
  for (let i = 0; i < prices.length; i++) {
    string += (prices[i].div(new BigNumber(1000000000000000000)).decimalPlaces(4)).toString();
    string += '\t';
  }
  console.log(string);
}

const augmentPrices = (prices, context) => {
  if (context.router === uniRouter) {
    prices[0] = prices[0]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
  }
  if (context.router === sushiRouter) {
    prices[1] = prices[1]
      .times(new BigNumber(0.98))
      .decimalPlaces(0);
  }
  return prices;
}

//TODO refactor get prices to match trade list
const getPrices = async (context) => {
  const token1address = wethAddress;
  const token2address = context.token;
  const otherTokenAmount = context.amount;
  const fsGasPrice = getContext().gasEstimation;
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