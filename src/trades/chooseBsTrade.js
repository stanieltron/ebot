import BigNumber from "bignumber.js";
import {getTradeByIndex} from "./bsTrades.js";
import {daiAddress, sushiRouter, uniRouter, usdcAddress, usdtAddress, wbtcAddress, wethAddress} from "../constants.js";
import {getUniContract} from "../contracts/uniContract.js";
import {getSushiContract} from "../contracts/sushiContract.js";
import {getBalancerContract} from "../contracts/balancerContract.js";
import {getInSlowBs} from "../globals/inSlowBs.js";
import {getTokenAmount} from "../tokenAmount.js";
import {getPrices} from "../subscribePrices.js";

export const chooseBsTrade = async (context) => {
  const prices = await getBsPrices(context);
  console.log('first bs prices log');
  logPrices(prices);
  const augmentedPrices = augmentPrices(prices, context);
  console.log('augmented bs prices log');
  logPrices(augmentedPrices);
  let bestTradeIndex = getBestTradeIndex(augmentedPrices);
  return { chosenBsTrade: getTradeByIndex(bestTradeIndex), price: prices[bestTradeIndex]};
  // if (new BigNumber(prices[bestTradeIndex]).isGreaterThan(context.amount.plus(context.profit.times(new BigNumber(0.8))))) {
  //   console.log('best price ' + prices[bestTradeIndex]);
  //   return getTradeByIndex(bestTradeIndex);
  // }
  // return null;
}

export const getBestTradeIndex = (prices) => {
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
  let gasPrice = getInSlowBs() ? getPrices().traderPrice : context.gasPrice;

  prices[2] = prices[2].minus(gasPrice.times(50000));
  prices[3] = prices[3].minus(gasPrice.times(150000));
  prices[4] = prices[4].minus(gasPrice.times(250000));
  prices[5] = prices[5].minus(gasPrice.times(350000));
  prices[6] = prices[6].minus(gasPrice.times(50000));
  prices[7] = prices[7].minus(gasPrice.times(50000));
  prices[8] = prices[8].minus(gasPrice.times(50000));
  prices[9] = prices[9].minus(gasPrice.times(50000));
  prices[10] = prices[10].minus(gasPrice.times(50000));
  prices[11] = prices[11].minus(gasPrice.times(50000));
  prices[12] = prices[12].minus(gasPrice.times(50000));

  if (!getInSlowBs()) {
    console.log('we are in fast bs');
    if (context.router === uniRouter) {
      prices[0] = prices[0].times(BigNumber(100));
    }
    if (context.router === sushiRouter) {
      prices[1] = prices[1].times(BigNumber(100));
    }
  }

  return prices;
}

export const getBsPrices = async (context) => {
  const token1address = wethAddress;
  const token2address = context.token;
  const otherTokenAmount = await getTokenAmount(context.token);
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