import {setInSlowBs} from "./globals/inSlowBs";

export const doBsTrade = async (context) => {
  const {chosenBsTrade, price} = chooseBsTrade(context);
  executeBsTrade(chosenBsTrade, context);
}

export const executeBsTrade = async (chosenBsTrade, context) => {
  chosenBsTrade()
    .once("transactionHash", function (hash) {
      logHash(hash);
    })
    .once("receipt", async function (receipt) {
      console.log('Successful BS! ' + receipt);
      setInSlowBs(false);
    })
    .once("error", async function (error) {
      console.log('BS failed');
      doSlowBsTrade(context);
    })
}

const doSlowBsTrade = async (context) => {
  setInSlowBs(true);
  const tokenAmount = getTokenAmount(context.token);
  if (tokenAmount === BigNumber(0)) {
    console.log('!!!!!!! BS failed but there are no tokens left, this is unexpected, please check the logs !!!!!');
    return;
  }
  const outcome = reestimateProfit(context, tokenAmount);
  const {chosenBsTrade, price} = chooseBsTrade(context);
  if (price > outcome) {
    executeBsTrade(chosenBsTrade, context);
  } else {
    setTimeout(() => {
      doSlowBsTrade(context);
    }, 10000);
  }

}