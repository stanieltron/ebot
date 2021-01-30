import BigNumber from "bignumber.js";
import {getInSlowBs, setInSlowBs} from "./globals/inSlowBs.js";
import {getTokenAmount} from "./tokenAmount.js";
import {chooseFsTrade} from "./trades/chooseFsTrade.js";
import {wethAddress} from "./constants";

export const doFsTrade = async (context) => {

  const chosenFsTrade = await chooseFsTrade(context);

  chosenFsTrade(context.amount, context.minAmountOut, wethAddress, context.token, context.gasEstimation)
    .once("transactionHash", function (hash) {
      logHash(hash);
    })
    .once("receipt", async function (receipt) {
      processReceipt(receipt, context);
    })
    .once("error", async function (error) {
      console.log('FR failed ' + error);
    })
}

const processReceipt = async (receipt, context) => {
  const tokenAmount = getTokenAmount(context.token);
  if (tokenAmount.isGreaterThan(new BigNumber(0)) && !getInSlowBs()) {
    console.log('BS failed before FR or not processed yet')
    doBsTrade(context);
  } else {
    console.log('ideal trade accomplished');
    setInSlowBs(false);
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
  console.log(spotTime + " MAME HASH FAST FR " + hash);
}