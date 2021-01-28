import BigNumber from "bignumber.js";
import {getTradeByIndex} from "./bsTrades.js";
import {daiAddress, sushiRouter, uniRouter, usdcAddress, usdtAddress, wbtcAddress, wethAddress} from "../constants.js";
import {getUniContract} from "../contracts/uniContract.js";
import {getSushiContract} from "../contracts/sushiContract.js";
import {getBalancerContract} from "../contracts/balancerContract.js";
import {getInSlowBs} from "../globals/inSlowBs.js";

export const chooseBsTrade = async (context) => {
  let prices = await getPrices(context);
  console.log('first bs prices log');
  logPrices(prices);
  prices = augmentPrices(prices, context);
  console.log('second bs prices log');
  logPrices(prices);
  let bestTradeIndex = prices[getBestTradeIndex(prices)];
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
  for (let price in prices) {
    string += price;
    string += ' ';
  }
  console.log(string);
}

const augmentPrices = (prices, context) => {
  //FIXME gas price?
  let gasPrice = getInSlowBs() ? getPrices().traderPrice : context.gasPrice;

  prices[2] = prices[2].minus(gasPrice.times(150000));
  prices[3] = prices[3].minus(gasPrice.times(250000));
  prices[4] = prices[4].minus(gasPrice.times(350000));
  prices[5] = prices[5].minus(gasPrice.times(450000));
  prices[6] = prices[6].minus(gasPrice.times(150000));
  prices[7] = prices[7].minus(gasPrice.times(150000));
  prices[8] = prices[8].minus(gasPrice.times(150000));
  prices[9] = prices[9].minus(gasPrice.times(150000));
  prices[10] = prices[10].minus(gasPrice.times(150000));
  prices[11] = prices[11].minus(gasPrice.times(150000));
  prices[12] = prices[12].minus(gasPrice.times(150000));

  if (!getInSlowBs()) {
    if (context.router === uniRouter) {
      prices[0] = prices[0].times(BigNumber(100));
      prices[6] = prices[6].times(BigNumber(100));
      prices[7] = prices[7].times(BigNumber(100));
      prices[8] = prices[8].times(BigNumber(100));
      prices[9] = prices[9].times(BigNumber(100));
    }
    if (context.router === sushiRouter) {
      prices[2] = prices[2].times(BigNumber(100));
      prices[10] = prices[10].times(BigNumber(100));
      prices[11] = prices[11].times(BigNumber(100));
      prices[12] = prices[12].times(BigNumber(100));
    }
  }

  return prices;
}

const getPrices = async (context) => {
  //FIXME doublecheck all parameters!!!
  const token1address = wethAddress;
  const token2address = context.token;
  //FIXME wrong amount!
  const otherTokenAmount = context.amount;
  //FIXME wrong gas estimation!
  const bsGasPrice = context.gasEstimation;
  const uniContract = getUniContract();
  const sushiContract = getSushiContract();
  const balancerContract = getBalancerContract();

  const uniAmount = uniContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [token2address, token1address]
    )
    .call();
  const sushiAmount = sushiContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [token2address, token1address]
    )
    .call();

  const balancerAmount2 = balancerContract.methods
    .viewSplitExactIn(
      token2address,
      token1address,
      otherTokenAmount,
      "2"
    )
    .call();

  const balancerAmount3 = balancerContract.methods
    .viewSplitExactIn(
      token2address,
      token1address,
      otherTokenAmount,
      "3"
    )
    .call();

  const balancerAmount4 = balancerContract.methods
    .viewSplitExactIn(
      token2address,
      token1address,
      otherTokenAmount,
      "4"
    )
    .call();

  const balancerAmount5 = balancerContract.methods
    .viewSplitExactIn(
      token2address,
      token1address,
      otherTokenAmount,
      "5"
    )
    .call();

  const uniAmountDAI = uniContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [
        token2address,
        daiAddress,
        token1address,
      ]
    )
    .call();

  const uniAmountUSDC = uniContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [
        token2address,
        usdcAddress,
        token1address,
      ]
    )
    .call();

  const uniAmountUSDT = uniContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [
        token2address,
        usdtAddress,
        token1address,
      ]
    )
    .call();

  const uniAmountWBTC = uniContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [
        token2address,
        wbtcAddress,
        token1address,
      ]
    )
    .call();

  const sushiAmountDAI = sushiContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [
        token2address,
        daiAddress,
        token1address,
      ]
    )
    .call();

  const sushiAmountUSDC = sushiContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [
        token2address,
        usdcAddress,
        token1address,
      ]
    )
    .call();

  const sushiAmountUSDT = sushiContract.methods
    .getAmountsOut(
      otherTokenAmount,
      [
        token2address,
        usdtAddress,
        token1address,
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