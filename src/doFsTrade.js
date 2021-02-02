import BigNumber from "bignumber.js";
import { getInSlowBs, setInSlowBs } from "./globals/inSlowBs.js";
import { getTokenAmount } from "./tokenAmount.js";
import { chooseFsTrade } from "./trades/chooseFsTrade.js";
import { wethAddress } from "./constants.js";
import { setInFs } from "./globals/inFs.js";
import { getPrices } from "./subscribePrices.js";
import { setContext } from "./globals/context.js";
import { doBsTrade } from "./doBsTrade.js";

export const doFsTrade = async (context) => {
  console.log("fs trade started");

  setContext(context);
  console.log("context set");
  const chosenFsTrade = await chooseFsTrade(context);
  console.log("fs trade chosen");

  setInFs(true);

  chosenFsTrade(
    context.amount.decimalPlaces(0),
    context.minAmountOut,
    wethAddress,
    context.token,
    context.gasEstimation
  )
    .once("transactionHash", function (hash) {
      logHash(hash);
    })
    .once("receipt", async function (receipt) {
      setInFs(false);
      processReceipt(receipt, context);
    })
    .once("error", async function (error) {
      setInFs(false);
      console.log("FR failed " + error);
    });
  //todo test
  // processReceipt({}, context);
  // setInFs(false);
};

const processReceipt = async (receipt, context) => {
  const tokenAmount = await getTokenAmount(context.token);
  console.log("token amount " + tokenAmount);
  // if (tokenAmount.isGreaterThan(new BigNumber(0)) && !getInSlowBs()) {
  //   console.log("BS failed before FR or not processed yet");
  //   context.gasPrice = getPrices().traderPrice;

  doSlowBsTrade(context);
  // } else {
  //   console.log("ideal trade accomplished");
  //   setInSlowBs(false);
  // }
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
  console.log(spotTime + " MAME HASH FAST FR " + hash);
};
