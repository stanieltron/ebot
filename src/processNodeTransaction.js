import { getWeb3Fs, getWeb3Ws, getWeb3Http } from "./web3api.js";
import { getInFs } from "./globals/inFs.js";
import { getMaxGasTracked, setMaxGasTracked } from "./globals/maxGasTracked.js";
import BigNumber from "bignumber.js";
import { getContext, setContext } from "./globals/context.js";
import { logContext } from "./processTrade.js";
import { doFsTrade } from "./doFsTrade.js";
import { TRADE_CONTRACT_ADDRESS } from "./constants.js";

//todo alter
const fsGasAmount = new BigNumber(100000);

export const processNodeTransaction = async (txHash) => {
  const web3Ws = getWeb3Ws();
  if (getInFs()) {
    const tx = await web3Ws.eth.getTransaction(txHash);
    let context = getContext();
    logContext("context for auction " + context);
    if (await checkTx(tx, context)) {
      const newGasPrice = calculateNewGasPrice(tx, context);
      setMaxGasTracked(newGasPrice);
      context.gasEstimation = newGasPrice;
      logGasPrice(context);
      setContext(context);
      doFsTrade(context);
    }
  }
};

const logGasPrice = (context) => {
  console.log(
    "DO new trade with higher gas of " +
      getMaxGasTracked() +
      " gwei for total " +
      getMaxGasTracked()
        .times(context.totalGas)
        .div(new BigNumber("1000000000000000000"))
        .decimalPlaces(4) +
      " eth estimated for gas"
  );
};

const calculateNewGasPrice = (tx, context) => {
  if (
    new BigNumber(tx.gasPrice).isGreaterThan(
      context.gasEstimation.times(new BigNumber(1.1))
    )
  ) {
    return new BigNumber(tx.gasPrice).plus(new BigNumber(3)).decimalPlaces(0);
  } else {
    return context.gasEstimation.times(new BigNumber(1.101)).decimalPlaces(0);
  }
};

const checkTx = async (tx, context) => {
  const web3Fs = getWeb3Fs();
  if (
    tx != null &&
    (await txIncludesTokenOrPool(tx, context.pair_address, context.token)) &&
    !isOwn(tx)
  ) {
    const nonce = await web3Fs.eth.getTransactionCount(tx.from);
    let maxGasAffordable = calculateMaxGasAffordable(context);
    logTxToSameToken(tx, nonce, maxGasAffordable);

    if (nonce - tx.nonce < 1) {
      if (
        new BigNumber(tx.gasPrice).isGreaterThan(
          new BigNumber(getMaxGasTracked())
        ) &&
        new BigNumber(tx.gasPrice).isLessThan(
          new BigNumber(maxGasAffordable).div(new BigNumber(fsGasAmount))
        )
      ) {
        return true;
      }
    }
  }
  return false;
};

const calculateMaxGasAffordable = (context) => {
  let limit;
  const profit = context.profit;
  if (
    BigNumber(profit).isLessThan(
      BigNumber("1200000000000").times(BigNumber(100000))
    )
  ) {
    limit = BigNumber(profit);
  } else {
    if (
      BigNumber(profit)
        .div(BigNumber(2))
        .isGreaterThan(BigNumber("1200000000000").times(BigNumber(100000)))
    ) {
      limit = BigNumber(profit).div(BigNumber(2));
    } else {
      limit = BigNumber("1200000000000").times(BigNumber(100000));
    }
  }
  return limit;
};

const isOwn = (tx) => {
  return tx.to
    .toString()
    .toLowerCase()
    .includes(TRADE_CONTRACT_ADDRESS.toLowerCase());
};

const txIncludesTokenOrPool = async (tx, pair_address, token2address) => {
  const web3Http = getWeb3Http();

  var txObject = {};

  tx.value
    ? (txObject = {
        from: tx.from,
        to: tx.to,
        data: tx.input,
        value: web3Http.utils.toHex(tx.value),
      })
    : (txObject = {
        from: tx.from,
        to: tx.to,
        data: tx.input,
      });

  //  console.log(tx.hash);
  const blocknumber = await web3Http.eth.getBlockNumber();
  const blockhash = await web3Http.eth.getBlock(blocknumber);

  return new Promise(function (resolve, reject) {
    web3Http.currentProvider.send(
      {
        method: "debug_traceCall",
        params: [txObject, blockhash.hash, { tracer: "callTracer" }],
        jsonrpc: "2.0",
        id: "2",
      },
      function (err, result) {
        if (
          JSON.stringify(result)
            .toLowerCase()
            .includes(pair_address.toLowerCase()) ||
          (tx.input != null &&
            (tx.input
              .toString()
              .toLowerCase()
              .includes(token2address.toLowerCase().substring(2)) ||
              tx.input
                .toString()
                .toLowerCase()
                .includes(token2address.toLowerCase().substring(2))))
        ) {
          // console.log("aaaaano");
          // console.log("input " + tx.input);
          // if (result) {
          //   for (let i = 0; i < result.result.calls.length; i++) {
          //     console.log(result.result.calls[i]);
          //   }
          // }

          resolve(true);
        } else {
          //  console.log("nie");
          resolve(false);
        }
      }
    );
  });
};

const logTxToSameToken = (tx, nonce, maxGasAffordable) => {
  const spotDate = new Date();
  const spotTime =
    spotDate.getHours() +
    ":" +
    spotDate.getMinutes() +
    ":" +
    spotDate.getSeconds() +
    ":" +
    spotDate.getMilliseconds();
  console.log(
    spotTime +
      " " +
      tx.hash +
      " " +
      nonce +
      " " +
      tx.nonce +
      " " +
      tx.gasPrice / 1000000000 +
      "     " +
      new BigNumber(fsGasAmount) +
      " " +
      new BigNumber(maxGasAffordable)
        .div(new BigNumber(fsGasAmount))
        .div(new BigNumber(1000000000)) +
      " " +
      getMaxGasTracked().div(new BigNumber(1000000000))
  );
};
