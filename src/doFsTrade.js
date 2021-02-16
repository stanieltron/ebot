import { chooseFsTrade } from "./trades/chooseFsTrade.js";
import { wethAddress } from "./constants.js";
import { setInFs } from "./globals/inFs.js";
import { setContext } from "./globals/context.js";
import { doSlowBsTrade } from "./doBsTrade.js";

export const doFsTrade = async (context) => {
  console.log("fs trade started");

  setContext(context);
  console.log("context set");
  const chosenFsTrade = await chooseFsTrade(context);
  if (chosenFsTrade === null) {
    return;
  }
  console.log("fs trade chosen");
  console.log("awaiting othertokens: " + context.minAmountOut);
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
  console.log("Successful fr, starting slow bs");
  doSlowBsTrade(context);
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
