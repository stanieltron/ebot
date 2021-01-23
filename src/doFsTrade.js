import BigNumber from "bignumber.js";
import {getInSlowBs, setInSlowBs} from "./globals/inSlowBs";

export const doFsTrade = async (context) => {

  const chosenFsTrade = chooseFsTrade(context);

  chosenFsTrade()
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