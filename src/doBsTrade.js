import {setInSlowBs} from "./globals/inSlowBs.js";
import {getTokenAmount} from "./tokenAmount.js";
import {chooseBsTrade} from "./trades/chooseBsTrade.js";
import {wethAddress} from "./constants.js";
import {getPrices} from "./subscribePrices.js";
import BigNumber from "bignumber.js";
import {updateEthStatus} from "./ethStatus.js";
import {getBestTradeIndex, getBsPrices} from "./trades/chooseBsTrade.js";
import {getMaxGasTracked} from "./globals/maxGasTracked";

export const doBsTrade = async (context) => {
  console.log('chosing bs trade')
  const {chosenBsTrade, price} = await chooseBsTrade(context);
  console.log('chosen bs trade')
  if (context.gasPrice.isLessThan(getPrices().fastPrice)) {
    console.log('medzisituacia');
  } else {
    console.log('bs trade');
    executeBsTrade(chosenBsTrade, context);
  }
}

export const executeBsTrade = async (chosenBsTrade, context) => {
  //todo correct the prices
  const amountOut = context.amount.plus(context.profit.times(new BigNumber(0.8)));
  console.log('amount out ' + amountOut)
  const gasprice = context.tries === 0 ? context.gasPrice : getPrices().traderPrice;
  // chosenBsTrade(amountOut, context.token, wethAddress, gasprice)
  //   .once("transactionHash", function (hash) {
  //     logHash(hash);
  //   })
  //   .once("receipt", async function (receipt) {
  //     console.log('Successful BS! ' + receipt);
  //     setInSlowBs(false);
  //     updateEthStatus();
  //   })
  //   .once("error", async function (error) {
  //     console.log('BS failed');
  //     doSlowBsTrade(context)
  //   })
  //todo test
  console.log('Successful BS! ');
  await updateEthStatus();
  setInSlowBs(false);
}

const doSlowBsTrade = async (context) => {
  setInSlowBs(true);
  context.tries += 1;
  const tokenAmount = await getTokenAmount(context.token);
  if (tokenAmount === BigNumber(0)) {
    console.log('!!!!!!! BS failed but there are no tokens left, this is unexpected, please check the logs !!!!!');
    return;
  }
  //todo return profit reestimation
  // const outcome = reestimateProfit(context, tokenAmount);
  const outcome = context.amount.plus(context.profit.times(new BigNumber(0.8)));
  if (context.tries > 100) {
    context.profit = new BigNumber(20000000000000000)
      .plus(new BigNumber(100000).times(getMaxGasTracked()))
      .plus(new BigNumber(100000).times(getPrices().traderPrice));
  }
  console.log('we want ' + context.profit.plus(context.amount));
  const {chosenBsTrade, price} = await chooseBsTrade(context);
  if ((price.isGreaterThan(context.amount.plus(context.profit.times(new BigNumber(0.8))))) || (context.tries > 3000)) {
    executeBsTrade(chosenBsTrade, context);
  } else {
    setTimeout(() => {
      doSlowBsTrade(context);
    }, 1000);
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