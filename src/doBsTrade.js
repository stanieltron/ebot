import { setInSlowBs } from "./globals/inSlowBs.js";
import { getTokenAmount } from "./tokenAmount.js";
import { chooseBsTrade } from "./trades/chooseBsTrade.js";
import { wethAddress } from "./constants.js";
import { getPrices } from "./subscribePrices.js";
import BigNumber from "bignumber.js";
import { updateEthStatus } from "./ethStatus.js";
import { getMaxGasTracked } from "./globals/maxGasTracked.js";
import { getInSlowBs } from "./globals/inSlowBs.js";
import {getFailuresCount, incrementFailures, resetFailures} from "./globals/bsFailures.js";

export const doBsTrade = async (context) => {
  console.log("chosing bs trade");
  const { chosenBsTrade, price } = await chooseBsTrade(context);
  console.log("chosen bs trade");
  if (context.gasPrice.isLessThan(getPrices().fastPrice)) {
    console.log("medzisituacia");
  } else {
    console.log("bs trade");
    executeFastBsTrade(chosenBsTrade, context);
  }
};

export const executeFastBsTrade = async (chosenBsTrade, context) => {
  const amountOut = context.amount
    .plus(context.profit.times(new BigNumber(0.8)))
    .decimalPlaces(0);
  console.log("amount out " + amountOut);
  const gasprice = context.gasPrice;
  chosenBsTrade(amountOut, context.token, wethAddress, gasprice)
    .once("transactionHash", function (hash) {
      logHash(hash);
    })
    .once("receipt", async function (receipt) {
      console.log("Successful fast BS! " + receipt);
      await updateEthStatus();
      setInSlowBs(false);
    })
    .once("error", async function (error) {
      console.log("Fast BS failed");
    });
};

export const executeSlowBsTrade = async (chosenBsTrade, context) => {
  //todo correct the prices
  const amountOut = context.amount
    .plus(context.profit.times(new BigNumber(0.8)))
    .decimalPlaces(0);
  console.log("amount out " + amountOut);
  const gasprice =
    context.tries === 0 ? context.gasPrice : getPrices().traderPrice;
  chosenBsTrade(amountOut, context.token, wethAddress, gasprice)
    .once("transactionHash", function (hash) {
      logHash(hash);
    })
    .once("receipt", async function (receipt) {
      console.log("Successful BS! " + receipt);
      resetFailures();
      await updateEthStatus();
      setInSlowBs(false);
    })
    .once("error", async function (error) {
      console.log("BS failed");
      if (getFailuresCount() < 3) {
        incrementFailures();
        doSlowBsTrade(context);
      } else {
        console.log("===\n===\n===\n===\n\n\n\n\nWE ARE IN TROUBLE\n\nTOKENS STUCKED\n\n\n\n===\n===\n===\n===");
      }
    });
  //todo test
  // console.log('Successful BS! ');
  // await updateEthStatus();
  // setInSlowBs(false);
};

const reestimateProfit = (context, tokenAmount) => {
  let outcome = context.amount.plus(context.profit.times(new BigNumber(0.8)));
  const modifier = tokenAmount.div(context.minAmountOut);
  if (getInSlowBs()) {
    console.log(
      "expected outcome modified from " +
        outcome +
        " to " +
        outcome.times(modifier).decimalPlaces(0)
    );
  }
  return outcome.times(modifier).decimalPlaces(0);
};

export const doSlowBsTrade = async (context) => {
  context.tries += 1;
  const tokenAmount = await getTokenAmount(context.token);
  if (tokenAmount === new BigNumber(0)) {
    console.log("No tokens on the wallet. Slow bs stopped.");
    setInSlowBs(false);
    return;
  }
  if (getInSlowBs()) {
    console.log("expected min amount out: " + context.minAmountOut);
    console.log("we bought tokens: " + tokenAmount);
  }
  if (context.tries > 100) {
    context.profit = new BigNumber(20000000000000000)
      .plus(new BigNumber(100000).times(getMaxGasTracked()))
      .plus(new BigNumber(100000).times(getPrices().traderPrice));
  }
  const outcome = reestimateProfit(context, tokenAmount);
  setInSlowBs(true);
  const { chosenBsTrade, price } = await chooseBsTrade(context);
  if (price.isGreaterThan(outcome) || context.tries > 3000) {
    executeSlowBsTrade(chosenBsTrade, context);
  } else {
    setTimeout(() => {
      doSlowBsTrade(context);
    }, 1000);
  }
};

const logHash = (hash) => {
  const spotDate = new Date();
  const spotTime =
    spotDate.getHours() +
    ":" +
    spotDate.getMinutes() +
    ":" +
    spotDate.getSeconds() +
    ":" +
    spotDate.getMilliseconds();
  console.log(spotTime + " MAME HASH BS " + hash);
};
