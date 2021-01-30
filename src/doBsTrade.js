import {setInSlowBs} from "./globals/inSlowBs.js";
import {getTokenAmount} from "./tokenAmount.js";
import {chooseBsTrade} from "./trades/chooseBsTrade.js";
import {wethAddress} from "./constants.js";
import {getPrices} from "./subscribePrices.js";

export const doBsTrade = async (context) => {
  const chosenBsTrade = chooseBsTrade(context);
  if (context.gasPrice.isLessThan(getPrices().fastPrice)) {
    setTimeout(() => {
      console.log('medzisituacia');
    }, 10000);
  } else {
    executeBsTrade(chosenBsTrade, context);
  }
}

export const executeBsTrade = async (chosenBsTrade, context) => {
  //todo correct the prices
  const amountOut = context.amount.add(context.profit.muln(0.8));
  chosenBsTrade(amountOut, context.token, wethAddress, getPrices().traderPrice)
    .once("transactionHash", function (hash) {
      logHash(hash);
    })
    .once("receipt", async function (receipt) {
      console.log('Successful BS! ' + receipt);
      setInSlowBs(false);
    })
    .once("error", async function (error) {
      console.log('BS failed');
    })
}

const doSlowBsTrade = async (context) => {
  setInSlowBs(true);
  const tokenAmount = getTokenAmount(context.token);
  if (tokenAmount === BigNumber(0)) {
    console.log('!!!!!!! BS failed but there are no tokens left, this is unexpected, please check the logs !!!!!');
    return;
  }
  //todo return profit reestimation
  // const outcome = reestimateProfit(context, tokenAmount);
  const outcome = context.amount.add(context.profit.muln(0.8));
  const chosenBsTrade = chooseBsTrade(context);
  if (chosenBsTrade != null) {
    executeBsTrade(chosenBsTrade, context);
  } else {
    setTimeout(() => {
      doSlowBsTrade(context);
    }, 10000);
  }
}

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
}