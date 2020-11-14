// Require express and body-parser

import express from "express";
import util from "util";

import bodyParser from "body-parser";
import Web3 from "web3";
import fs from "fs";
//import BigNumber from "big-integer";
import math from "mathjs";
import lineReader from "line-reader";

import UniswapFactoryABI from "./uniswapFactoryAbi.js";
import UniswapTokenPairABI from "./uniswapTokenPairABI.js";
import UniswapTokenABI from "./uniswapTokenABI.js";
import UniswapRouterABI from "./uniswapRouterABI.js";
import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";
import { timeStamp } from "console";

const app = express();
const PORT = 3000;

// Tell express to use body-parser's JSON parsing
app.use(bodyParser.json());

var web3 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

var web3Test = new Web3(
  "https://ropsten.infura.io/v3/4f953b391a9d45f3b47321b892c1aea6"
);

// wallet file password
let password = "bohatier";

//wallet creation, run once to create the wallet file

// web3.eth.accounts.wallet.create(1);
// let encryptedWallet = web3.eth.accounts.wallet.encrypt(password);
// fs.writeFile('wallet.json', JSON.stringify(encryptedWallet), function (err,data) {
//     if (err) {
//         return console.log(err);
//     }
//     console.log(JSON.stringify(encryptedWallet));
// });

// wallet reading from file

let rawdata = fs.readFileSync("wallet.json");
let keystoreArray = JSON.parse(rawdata);
console.log(keystoreArray);
let wallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password);

/////////////////////

var approvedList = {};
lineReader.eachLine("approvals.txt", function (line) {
  approvedList[line] = "1";
});

let allowedTokens = JSON.parse(fs.readFileSync("tokens.json"))

const factoryContract = new web3.eth.Contract(
  UniswapFactoryABI, // import the contracts's ABI and use it here
  "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f"
);
const routerContract = new web3.eth.Contract(
  UniswapRouterABI,
  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
);
const checkETHonContract = new web3.eth.Contract(
  ERC20ABI,
  "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2"
);

const frontRunAmount = (amountI, reserveI, reserveOu, minAmountOu) => {
  const amountIn = BigNumber(amountI);
  const reserveIn = BigNumber(reserveI);
  const reserveOut = BigNumber(reserveOu);
  const minAmountOut = BigNumber(minAmountOu);

  const B = BigNumber(-994009)
    .times(amountIn)
    .times(minAmountOut)
    .minus(BigNumber(1997000).times(reserveIn).times(minAmountOut));
  const D1 = BigNumber(994009)
    .times(BigNumber(994009))
    .times(amountIn)
    .times(amountIn)
    .times(minAmountOut)
    .times(minAmountOut);
  const D2 = BigNumber(1997000)
    .times(BigNumber(1997000))
    .times(reserveIn)
    .times(reserveIn)
    .times(minAmountOut)
    .times(minAmountOut);
  const D3 = BigNumber(3988000000000)
    .times(reserveIn)
    .times(reserveIn)
    .times(minAmountOut)
    .times(minAmountOut);
  const D4 = BigNumber(5964054000)
    .times(amountIn)
    .times(reserveIn)
    .times(minAmountOut)
    .times(minAmountOut);
  const D5 = BigNumber(3976036000000)
    .times(reserveIn)
    .times(reserveOut)
    .times(amountIn)
    .times(minAmountOut);

  // const D =
  //   BigNumber(994009).times(BigNumber(994009)).times(amountIn).times(amountIn).times(minAmountOut).times(minAmountOut) +
  //   BigNumber(1997000) * BigNumber(1997000) * reserveIn * reserveIn * minAmountOut * minAmountOut -
  //   BigNumber(3988000000000) * reserveIn * reserveIn * minAmountOut * minAmountOut -
  //   BigNumber(5964054000) * amountIn * reserveIn * minAmountOut * minAmountOut +
  //   BigNumber(3976036000000) * reserveIn * reserveOut * amountIn * minAmountOut;

  const D = D1.plus(D2).minus(D3).minus(D4).plus(D5);
  const SqrtD = D.sqrt();
  const AC_4 = BigNumber(1994000).times(BigNumber(minAmountOut));
  const maxFrontRunAmount = B.plus(SqrtD).div(AC_4);
  // const maxFrontRunAmount = (-B + Math.sqrt(D)) / AC_4;

  return maxFrontRunAmount;
};

const minRunAmount = (amountI, reserveI, reserveOu, totalGa) => {
  const amountIn = BigNumber(amountI);
  const reserveIn = BigNumber(reserveI);
  const reserveOut = BigNumber(reserveOu);
  const totalGas = BigNumber(totalGa);

  const B1 = BigNumber(-5991000)
    .times(reserveOut)
    .times(reserveIn)
    .times(reserveIn);
  const B2 = BigNumber(991026973)
    .times(reserveOut)
    .times(amountIn)
    .times(amountIn);
  const B3 = BigNumber(1985035973)
    .times(reserveOut)
    .times(reserveIn)
    .times(amountIn);
  const B4 = BigNumber(-1991009000)
    .times(reserveOut)
    .times(reserveIn)
    .times(totalGas);
  const B5 = BigNumber(-991026973)
    .times(reserveOut)
    .times(amountIn)
    .times(totalGas);
  const B = B1.plus(B2).plus(B3).plus(B4).plus(B5);

  const D1 = BigNumber(5991000)
    .times(reserveOut)
    .times(reserveIn)
    .times(reserveIn);
  const D2 = BigNumber(-991026973)
    .times(reserveOut)
    .times(amountIn)
    .times(amountIn);
  const D3 = BigNumber(-1985035973)
    .times(reserveOut)
    .times(reserveIn)
    .times(amountIn);
  const D4 = BigNumber(1991009000)
    .times(reserveOut)
    .times(reserveIn)
    .times(totalGas);
  const D5 = BigNumber(991026973)
    .times(reserveOut)
    .times(amountIn)
    .times(totalGas);
  const D_1 = D1.plus(D2).plus(D3).plus(D4).plus(D5);

  const D6 = BigNumber(4000000000)
    .times(reserveOut)
    .times(reserveIn)
    .times(reserveIn)
    .times(totalGas);
  const D7 = BigNumber(1991009000).times(reserveOut).times(reserveIn);
  const D8 = BigNumber(991026973).times(reserveOut).times(amountIn);
  const D_2 = D6.times(D7.plus(D8));

  const D = D_1.times(D_1).minus(D_2);
  const SqrtD = D.sqrt();
  const AC_4 = BigNumber(2).times(
    BigNumber(1991009000)
      .times(reserveOut)
      .times(reserveIn)
      .plus(BigNumber(991026973).times(reserveOut).times(amountIn))
  );

  const minRunAmount = B.minus(SqrtD).div(AC_4);

  return minRunAmount;
};

const expectedProfit = (
  amountIn_frontru,
  amountIn_trad,
  reserveI,
  reserveOu
) => {
  const amountIn_frontrun = BigNumber(amountIn_frontru);
  const amountIn_trade = BigNumber(amountIn_trad);
  const reserveIn = BigNumber(reserveI);
  const reserveOut = BigNumber(reserveOu);

  const amountOut_frontrun_num = amountIn_frontrun
    .times(BigNumber("997"))
    .times(reserveOut);
  const amountOut_frontrun_denom = reserveIn
    .times(BigNumber(1000))
    .plus(amountIn_frontrun.times(BigNumber(997)));
  const amountOut_frontrun = amountOut_frontrun_num.div(
    amountOut_frontrun_denom
  );

  const reserveIn_AF = reserveIn.plus(amountIn_frontrun);
  const reserveOut_AF = reserveOut.minus(amountOut_frontrun);

  const amountOut_trade_num = amountIn_trade
    .times(BigNumber("997"))
    .times(reserveOut_AF);
  const amountOut_trade_denom = reserveIn_AF
    .times(BigNumber(1000))
    .plus(amountIn_trade.times(BigNumber(997)));
  const amountOut_trade = amountOut_trade_num.div(amountOut_trade_denom);

  const reserveIn_AT = reserveIn_AF.plus(amountIn_trade);
  const reserveOut_AT = reserveOut_AF.minus(amountOut_trade);

  const amountOut_tradeBack_num = amountOut_frontrun
    .times(BigNumber("997"))
    .times(reserveIn_AT);
  const amountOut_tradeBack_denom = reserveOut_AT
    .times(BigNumber(1000))
    .plus(amountOut_frontrun.times(BigNumber(997)));
  const amountOut_tradeBack = amountOut_tradeBack_num.div(
    amountOut_tradeBack_denom
  );

  const expectedProfit = amountOut_tradeBack.minus(amountIn_frontrun);

  return expectedProfit;
};

const amountOut = (amountIn, reserveIn, reserveOut) => {
  const amountOut =
    (BigNumber(amountIn) * BigNumber(997) * BigNumber(reserveOut)) /
    (BigNumber(reserveIn) * BigNumber(1000) +
      BigNumber(amountIn) * BigNumber(997));

  return amountOut;
};

// wrong names of variables
// amount out not counting in price change with actual frontrun trade
const expected_amountOut_tradeBack = (
  amountIn_frontru,
  amountIn_trad,
  reserveI,
  reserveOu
) => {
  const amountIn_frontrun = BigNumber(amountIn_frontru);
  const amountIn_trade = BigNumber(amountIn_trad);
  const reserveIn = BigNumber(reserveI);
  const reserveOut = BigNumber(reserveOu);

  const amountOut_frontrun_num = amountIn_frontrun
    .times(BigNumber("997"))
    .times(reserveOut);
  const amountOut_frontrun_denom = reserveIn
    .times(BigNumber(1000))
    .plus(amountIn_frontrun.times(BigNumber(997)));
  const amountOut_frontrun = amountOut_frontrun_num.div(
    amountOut_frontrun_denom
  );

  const reserveIn_AF = reserveIn;
  const reserveOut_AF = reserveOut;

  const amountOut_trade_num = amountIn_trade
    .times(BigNumber("997"))
    .times(reserveOut_AF);
  const amountOut_trade_denom = reserveIn_AF
    .times(BigNumber(1000))
    .plus(amountIn_trade.times(BigNumber(997)));
  const amountOut_trade = amountOut_trade_num.div(amountOut_trade_denom);

  const reserveIn_AT = reserveIn_AF.plus(amountIn_trade);
  const reserveOut_AT = reserveOut_AF.minus(amountOut_trade);

  const amountOut_tradeBack_num = amountOut_frontrun
    .times(BigNumber("997"))
    .times(reserveIn_AT);
  const amountOut_tradeBack_denom = reserveOut_AT
    .times(BigNumber(1000))
    .plus(amountOut_frontrun.times(BigNumber(997)));
  const amountOut_tradeBack = amountOut_tradeBack_num.div(
    amountOut_tradeBack_denom
  );

  return amountOut_tradeBack;
};

const log = (
  req,
  token1symbol,
  token2symbol,
  token1Amount,
  token2Amount,
  expectedPriceFormula,
  expectedPriceUniSwap,
  maxFrontRunAmount,
  expectedProf,
  totalGas,
  profitAfterGas,

  token1Amount_expectedAfterTrade,
  token2Amount_expectedAfterTrade,

  frontRunAmount_min,
  tradeBack_min,
  realTradeBack_min,
  profit_min,
  realProfit_min,
  profitAfterGas_min,
  realProfitAfterGas_min,

  frontRunAmount_mid,
  tradeBack_mid,
  realTradeBack_mid,
  profit_mid,
  realProfit_mid,
  profitAfterGas_mid,
  realProfitAfterGas_mid,

  frontRunAmount_max,
  tradeBack_max,
  realTradeBack_max,
  profit_max,
  realProfit_max,
  profitAfterGas_max,
  realProfitAfterGas_max,

  value_pending,
  amountOut_pending
) => {
  const status = req.body.status ? req.body.status : "";
  const hash = req.body.hash ? req.body.hash : "";
  const value = req.body.value ? req.body.value : "";
  const gas = req.body.gas ? req.body.gas : "";
  const gasPrice = req.body.gasPrice ? req.body.gasPrice : "";
  const gasUsed = req.body.gasUsed ? req.body.gasUsed : "";
  const failureReason = req.body.failureReason ? req.body.failureReason : "";
  const timeStamp = req.body.timeStamp ? req.body.timeStamp : "";
  const timePending = req.body.timePending ? req.body.timePending : "";
  const blockHash = req.body.blockHash ? req.body.blockHash : "";
  const blockNumber = req.body.blockNumber ? req.body.blockNumber : "";
  const transactionIndex = req.body.transactionIndex
    ? req.body.transactionIndex
    : "";
  const input = req.body.input ? req.body.input : "";
  const contractType = req.body.contractCall.contractType
    ? req.body.contractCall.contractType
    : "";
  const contractAddress = req.body.contractCall.contractAddress
    ? req.body.contractCall.contractAddress
    : "";
  const methodName = req.body.contractCall.methodName
    ? req.body.contractCall.methodName
    : "";
  const amountOutMin = req.body.contractCall.params.amountOutMin
    ? req.body.contractCall.params.amountOutMin
    : "";
  const params_path_1 = req.body.contractCall.params.path
    ? req.body.contractCall.params.path[0]
    : "";
  const params_path_2 = req.body.contractCall.params.path
    ? req.body.contractCall.params.path[1]
    : "";
  const deadline = req.body.contractCall.params.deadline
    ? req.body.contractCall.params.deadline
    : "";

  fs.appendFile(
    "mempoolLog.csv",

    status +
      "," +
      hash +
      "," +
      value +
      "," +
      gas +
      "," +
      gasPrice +
      "," +
      gasUsed +
      "," +
      failureReason +
      "," +
      timeStamp +
      "," +
      timePending +
      "," +
      blockHash +
      "," +
      blockNumber +
      "," +
      transactionIndex +
      "," +
      input +
      "," +
      contractType +
      "," +
      contractAddress +
      "," +
      methodName +
      "," +
      params_path_1 +
      "," +
      params_path_2 +
      "," +
      deadline +
      "," +
      "" +
      "," +
      token1symbol +
      "," +
      token2symbol +
      "," +
      token1Amount +
      "," +
      token2Amount +
      "," +
      expectedPriceFormula +
      "," +
      expectedPriceUniSwap +
      "," +
      amountOutMin +
      "," +
      maxFrontRunAmount +
      "," +
      expectedProf +
      "," +
      totalGas +
      "," +
      profitAfterGas +
      "," +
      token1Amount_expectedAfterTrade +
      "," +
      token2Amount_expectedAfterTrade +
      "," +
      frontRunAmount_min +
      "," +
      tradeBack_min +
      "," +
      realTradeBack_min +
      "," +
      profit_min +
      "," +
      realProfit_min +
      "," +
      profitAfterGas_min +
      "," +
      realProfitAfterGas_min +
      "," +
      frontRunAmount_mid +
      "," +
      tradeBack_mid +
      "," +
      realTradeBack_mid +
      "," +
      profit_mid +
      "," +
      realProfit_mid +
      "," +
      profitAfterGas_mid +
      "," +
      realProfitAfterGas_mid +
      "," +
      frontRunAmount_max +
      "," +
      tradeBack_max +
      "," +
      realTradeBack_max +
      "," +
      profit_max +
      "," +
      realProfit_max +
      "," +
      profitAfterGas_max +
      "," +
      realProfitAfterGas_max +
      "," +
      value_pending +
      "," +
      amountOut_pending +
      "\r\n",
    function (err) {
      if (err) throw err;
    }
  );

  fs.appendFile(
    "fullLog.txt",
    util.inspect(req.body, false, null, true /* enable colors */),
    function (err) {
      if (err) throw err;
    }
  );
};

fs.stat("mempoolLog.csv", function (err, stat) {
  if (err == null) {
  } else if (err.code === "ENOENT") {
    // file does not exist
    fs.appendFile(
      "mempoolLog.csv",

      "status" +
        "," +
        "hash" +
        "," +
        "value" +
        "," +
        "gas" +
        "," +
        "gasPrice" +
        "," +
        "gasUsed" +
        "," +
        "failureReason" +
        "," +
        "timeStamp" +
        "," +
        "timePending" +
        "," +
        "blockHash" +
        "," +
        "blockNumber" +
        "," +
        "transactionIndex" +
        "," +
        "input" +
        "," +
        "contractType" +
        "," +
        "contractAddress" +
        "," +
        "methodName" +
        "," +
        "params_path_1" +
        "," +
        "params_path_2" +
        "," +
        "deadline" +
        "," +
        "" +
        "," +
        "token1symbol" +
        "," +
        "token2symbol" +
        "," +
        "token1Amount" +
        "," +
        "token2Amount" +
        "," +
        "expectedPriceFormula" +
        "," +
        "expectedPriceUniSwap" +
        "," +
        "amountOutMin" +
        "," +
        "maxFrontRunAmount" +
        "," +
        "expectedProf" +
        "," +
        "totalGas" +
        "," +
        "profitAfterGas" +
        "," +
        "token1Amount_expectedAfterTrade" +
        "," +
        "token2Amount_expectedAfterTrade" +
        "," +
        "frontRunAmount_min" +
        "," +
        "tradeBack_min" +
        "," +
        "realTradeBack_min" +
        "," +
        "profit_min" +
        "," +
        "realProfit_min" +
        "," +
        "profitAfterGas_min" +
        "," +
        "realProfitAfterGas_min" +
        "," +
        "frontRunAmount_mid" +
        "," +
        "tradeBack_mid" +
        "," +
        "realTradeBack_mid" +
        "," +
        "profit_mid" +
        "," +
        "realProfit_mid" +
        "," +
        "profitAfterGas_mid" +
        "," +
        "realProfitAfterGas_mid" +
        "," +
        "frontRunAmount_max" +
        "," +
        "tradeBack_max" +
        "," +
        "realTradeBack_max" +
        "," +
        "profit_max" +
        "," +
        "realProfit_max" +
        "," +
        "profitAfterGas_max" +
        "," +
        "realProfitAfterGas_max" +
        "," +
        "value_pending" +
        "," +
        "amountOut_pending" +
        "\r\n",

      function (err) {
        if (err) throw err;
      }
    );
  } else {
    console.log("Some other error: ", err.code);
  }
});

// PENDING PHASE FILLED IN VARIABLES
const pendingData = {};

var intrade = 0;
var counter = 0;
var frontRunHash = null;
var frontRunConfirmed = false;
var ethStatus = 0;

web3.eth.getBalance(wallet[0].address).then((res) => {
  ethStatus = res;
});

app.post("/hook", async (req, res) => {
  counter++;

  var token1symbol = "";
  var token2symbol = "";

  var token1Amount = 0;
  var token2Amount = 0;
  var expectedPriceUniSwap = 0;
  const amountIn = BigNumber(req.body.value);
  const valueHuman = BigNumber(req.body.value).div(
    BigNumber(1000000000000000000)
  );

  var pairAddress = "";
  const token1address = req.body.contractCall.params.path[0];
  const token2address = req.body.contractCall.params.path[1];

  factoryContract.methods
    .getPair(
      req.body.contractCall.params.path[0],
      req.body.contractCall.params.path[1]
    )
    .call()
    .then(function (result) {
      pairAddress = result;

      const tokenPairContract = new web3.eth.Contract(
        UniswapTokenPairABI, // import the contracts's ABI and use it here
        pairAddress
      );

      tokenPairContract.methods
        .getReserves()
        .call()
        .then(async function (result) {
          tokenPairContract.methods
            .token0()
            .call()
            .then(async function (result2) {
              if (req.body.contractCall.params.path[0] === result2) {
                token1Amount = BigNumber(result._reserve0);
                token2Amount = BigNumber(result._reserve1);
              } else {
                token1Amount = BigNumber(result._reserve1);
                token2Amount = BigNumber(result._reserve0);
              }

              const expectedPriceFormula = amountOut(
                req.body.value,
                token1Amount,
                token2Amount
              );

              //Get token symbols
              const tokenContract1 = new web3.eth.Contract(
                UniswapTokenABI,
                token1address
              );
              const tokenContract2 = new web3.eth.Contract(
                UniswapTokenABI,
                token2address
              );

              tokenContract1.methods
                .symbol()
                .call()
                .then(function (result) {
                  token1symbol = result;
                });
              tokenContract2.methods
                .symbol()
                .call()
                .then(function (result) {
                  token2symbol = result;
                });
              //Get token symbols

              const gasUsed = req.body.gas * req.body.gasPrice;
              const totalGas = gasUsed * 2 * 2;

              var frontRunAmount_max = 0;
              if (req.body.contractCall.params.amountOutMin) {
                frontRunAmount_max = frontRunAmount(
                  amountIn,
                  token1Amount,
                  token2Amount,
                  BigNumber(req.body.contractCall.params.amountOutMin)
                );
                frontRunAmount_max = frontRunAmount_max.decimalPlaces(0);
              }
              const profit_max = expectedProfit(
                frontRunAmount_max,
                amountIn,
                token1Amount,
                token2Amount
              );

              //TODO this is an aprox number for now
              //totalGas / expectedProf * maxFrontRun

              const frontRunAmount_min = BigNumber(totalGas)
                .times(BigNumber(frontRunAmount_max))
                .div(BigNumber(profit_max))

                .decimalPlaces(0);
              const profit_min = expectedProfit(
                frontRunAmount_min,
                amountIn,
                token1Amount,
                token2Amount
              );

              const frontRunAmount_mid = BigNumber(frontRunAmount_min)
                .plus(BigNumber(frontRunAmount_max))
                .div(BigNumber(2))
                .decimalPlaces(0);
              const profit_mid = expectedProfit(
                frontRunAmount_mid,
                amountIn,
                token1Amount,
                token2Amount
              );
              //TODO this is an aprox number for now

              const profitAfterGas_min = profit_min - totalGas;
              const profitAfterGas_mid = profit_mid - totalGas;
              const profitAfterGas_max = profit_max - totalGas;

              const deadLine = BigNumber(
                req.body.contractCall.params.deadline
              ).minus(BigNumber(5));

              const actualTime = BigNumber(
                new Date().getTime()
              ).dividedToIntegerBy(BigNumber(1000));

              const notExpired = actualTime.isLessThan(deadLine);

              const minAmountOutBuffer = BigNumber(expectedPriceFormula)
                .minus(BigNumber(req.body.contractCall.params.amountOutMin))
                .times(BigNumber(100))
                .div(BigNumber(expectedPriceFormula));

              console.log("");

              if (intrade === 0) {
                console.log(
                  "--------------------------------------------------------------------------------------"
                );
                console.log(
                  "E: " +
                    BigNumber(req.body.value).div(
                      BigNumber(1000000000000000000)
                    ) +
                    " " +
                    req.body.status +
                    " " +
                    req.body.hash
                );
                console.log(counter + " " + token1symbol + " " + token2symbol);
                console.log("");
                console.log("eth na penazenke " + ethStatus);
                console.log("INTRADE: " + intrade);
                console.log("status: " + req.body.status);
                console.log("notExpired: " + notExpired);
                console.log("");
                console.log(
                  "frontRunAmount_min " +
                    BigNumber(frontRunAmount_min).div(
                      BigNumber("1000000000000000000")
                    )
                );
                console.log(
                  "frontRunAmount_mid " +
                    BigNumber(frontRunAmount_mid).div(
                      BigNumber("1000000000000000000")
                    )
                );
                console.log(
                  "frontRunAmount_max " +
                    BigNumber(frontRunAmount_max).div(
                      BigNumber("1000000000000000000")
                    )
                );
                console.log("");
                console.log(
                  "profitAfterGas_min " +
                    BigNumber(profitAfterGas_min).div(
                      BigNumber("1000000000000000000")
                    )
                );
                console.log(
                  "profitAfterGas_mid " +
                    BigNumber(profitAfterGas_mid).div(
                      BigNumber("1000000000000000000")
                    )
                );
                console.log(
                  "profitAfterGas_max " +
                    BigNumber(profitAfterGas_max).div(
                      BigNumber("1000000000000000000")
                    )
                );
                console.log("");
                console.log(
                  "minAmountOutBuffer " + BigNumber(minAmountOutBuffer)
                );
                console.log("");

                if (
                  BigNumber(ethStatus).isGreaterThan(
                    BigNumber(frontRunAmount_mid)
                  )
                ) {
                  console.log("ethStatus              OK");
                } else {
                  console.log("ethStatus              NOT OK");
                }

                if (intrade === 0) {
                  console.log("intrade                OK");
                } else {
                  console.log("intrade                NOT OK");
                }

                if (req.body.status === "pending") {
                  console.log("pending                OK");
                } else {
                  console.log("pending                NOT OK");
                }

                if (notExpired) {
                  console.log("notExpired             OK");
                } else {
                  console.log("notExpired             NOT OK");
                }

                if (BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0))) {
                  console.log("frontRunAmount_max     OK");
                } else {
                  console.log("frontRunAmount_max     NOT OK");
                }

                if (BigNumber(profitAfterGas_max).isGreaterThan(BigNumber(0))) {
                  console.log("profitAfterGas_max     OK");
                } else {
                  console.log("profitAfterGas_max     NOT OK");
                }

                if (BigNumber(profitAfterGas_mid).isGreaterThan(BigNumber(10000000000000000))) {
                  console.log("profitAfterGas_mid     OK");
                } else {
                  console.log("profitAfterGas_mid     NOT OK");
                }

                if (
                  BigNumber(frontRunAmount_mid).isLessThan(
                    BigNumber(1600000000000000000)
                  )
                ) {
                  console.log("frontRunAmount_mid     OK");
                } else {
                  console.log("frontRunAmount_mid     NOT OK");
                }

                if (
                  BigNumber(minAmountOutBuffer).isGreaterThan(BigNumber(0.8))
                ) {
                  console.log("minAmountOutBuffer     OK");
                } else {
                  console.log("minAmountOutBuffer     NOT OK");
                }

                if (allowedTokens.includes(token2address.toLowerCase())) {
                  console.log("trusted token          OK")
                } else {
                  console.log("trusted token          NOT OK")
                }
                console.log("");

                if (
                  BigNumber(frontRunAmount_mid).isGreaterThan(
                    BigNumber(10000000000000000000)
                  ) &&
                  BigNumber(frontRunAmount_mid).isLessThan(
                    BigNumber(20000000000000000000)
                  )
                ) {
                  console.log("BOLO BY VOSLO S 2");
                }
                console.log(
                  "--------------------------------------------------------------------------------------"
                );
              } else {
                if (
                  BigNumber(ethStatus).isGreaterThan(
                    BigNumber(frontRunAmount_mid)
                  ) &&
                  intrade === 1 &&
                  req.body.status === "pending" &&
                  notExpired &&
                  BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0)) &&
                  BigNumber(profitAfterGas_max).isGreaterThan(BigNumber(0)) &&
                  BigNumber(profitAfterGas_mid).isGreaterThan(BigNumber(10000000000000000)) &&
                  BigNumber(frontRunAmount_mid).isLessThan(
                    BigNumber(1600000000000000000)
                  ) &&
                  BigNumber(minAmountOutBuffer).isGreaterThan(BigNumber(0.8)) &&
                  allowedTokens.includes(token2address.toLowerCase())
                ) {
                  console.log(req.body.hash + " MISSED - IN TRADE");
                } else {
                }
              }

              log(
                req,
                token1symbol,
                token2symbol,
                token1Amount,
                token2Amount,
                expectedPriceFormula,
                expectedPriceUniSwap,
                frontRunAmount_max,
                profit_max,
                totalGas,
                profitAfterGas_max,

                "",
                "",
                "",
                "",
                "",
                "",
                "",
                "",
                "",

                "",
                "",
                "",
                "",
                "",
                "",
                "",

                "",
                "",
                "",
                "",
                "",
                "",
                "",

                "",
                ""
              );

              // SPOT VIABLE PENDING TRANSACTION
              // SPOT VIABLE PENDING TRANSACTION
              // SPOT VIABLE PENDING TRANSACTION

              if (
                BigNumber(ethStatus).isGreaterThan(
                  BigNumber(frontRunAmount_mid)
                ) &&
                intrade === 0 &&
                req.body.status === "pending" &&
                notExpired &&
                BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0)) &&
                BigNumber(profitAfterGas_max).isGreaterThan(BigNumber(0)) &&
                BigNumber(profitAfterGas_mid).isGreaterThan(BigNumber(10000000000000000)) &&
                BigNumber(frontRunAmount_mid).isLessThan(
                  BigNumber(1600000000000000000)
                ) &&
                BigNumber(minAmountOutBuffer).isGreaterThan(BigNumber(0.8)) &&
                allowedTokens.includes(token2address.toLowerCase())
              ) {
                intrade = 1;

                const token1Amount_expectedAfterTrade = BigNumber(
                  token1Amount
                ).plus(BigNumber(req.body.value));
                const token2Amount_expectedAfterTrade = BigNumber(
                  token2Amount
                ).minus(BigNumber(expectedPriceFormula));

                const amountOutFrontRun_min = amountOut(
                  frontRunAmount_min,
                  token1Amount,
                  token2Amount
                );
                const amountOutFrontRun_mid = amountOut(
                  frontRunAmount_mid,
                  token1Amount,
                  token2Amount
                );
                const amountOutFrontRun_max = amountOut(
                  frontRunAmount_max,
                  token1Amount,
                  token2Amount
                );

                const tradeBack_min = amountOut(
                  amountOutFrontRun_min,
                  token2Amount_expectedAfterTrade,
                  token1Amount_expectedAfterTrade
                );
                const tradeBack_mid = amountOut(
                  amountOutFrontRun_mid,
                  token2Amount_expectedAfterTrade,
                  token1Amount_expectedAfterTrade
                );
                const tradeBack_max = amountOut(
                  amountOutFrontRun_max,
                  token2Amount_expectedAfterTrade,
                  token1Amount_expectedAfterTrade
                );

                console.log("");
                console.log("");

                const startTime = new Date();
                console.log(
                  startTime.getHours() +
                    ":" +
                    startTime.getMinutes() +
                    ":" +
                    startTime.getSeconds() +
                    ":" +
                    startTime.getMilliseconds() +
                    " TRADE START " +
                    " carujeme s " +
                    frontRunAmount_mid +
                    " " +
                    BigNumber(frontRunAmount_mid).div(
                      BigNumber(1000000000000000000)
                    ) +
                    " dufajme v " +
                    profitAfterGas_mid +
                    " " +
                    BigNumber(profitAfterGas_mid).div(
                      BigNumber(1000000000000000000)
                    )
                );

                console.log("");

                pendingData[req.body.hash] = {
                  token1Amount_expectedAfterTrade: token1Amount,
                  token2Amount_expectedAfterTrade: token2Amount,

                  amountOutFrontRun_min: amountOutFrontRun_min,
                  amountOutFrontRun_mid: amountOutFrontRun_mid,
                  amountOutFrontRun_max: amountOutFrontRun_max,

                  frontRunAmount_min: frontRunAmount_min,
                  frontRunAmount_mid: frontRunAmount_mid,
                  frontRunAmount_max: frontRunAmount_max,

                  D_E_tradeBack_min: tradeBack_min,
                  D_E_tradeBack_mid: tradeBack_mid,
                  D_E_tradeBack_max: tradeBack_max,

                  S_E_profitAfterGas_min: profitAfterGas_min,
                  S_E_profitAfterGas_mid: profitAfterGas_mid,
                  S_E_profitAfterGas_max: profitAfterGas_max,

                  S_E_profit_min: profit_min,
                  S_E_profit_mid: profit_mid,
                  S_E_profit_max: profit_max,

                  value_pending: req.body.value,
                  amountOut_pending: expectedPriceFormula,
                };

                log(
                  req,
                  token1symbol,
                  token2symbol,
                  token1Amount,
                  token2Amount,
                  expectedPriceFormula,
                  expectedPriceUniSwap,
                  frontRunAmount_max,
                  profit_max,
                  totalGas,
                  profitAfterGas_max,

                  pendingData[req.body.hash].token1Amount_expectedAfterTrade,
                  pendingData[req.body.hash].token2Amount_expectedAfterTrade,

                  pendingData[req.body.hash].frontRunAmount_min,
                  pendingData[req.body.hash].tradeBack_min,
                  "",
                  pendingData[req.body.hash].profit_min,
                  "",
                  pendingData[req.body.hash].profitAfterGas_min,
                  "",

                  pendingData[req.body.hash].frontRunAmount_mid,
                  pendingData[req.body.hash].tradeBack_mid,
                  "",
                  pendingData[req.body.hash].profit_mid,
                  "",
                  pendingData[req.body.hash].profitAfterGas_mid,
                  "",

                  pendingData[req.body.hash].frontRunAmount_max,
                  pendingData[req.body.hash].tradeBack_max,
                  "",
                  pendingData[req.body.hash].profit_max,
                  "",
                  pendingData[req.body.hash].profitAfterGas_max,
                  "",

                  pendingData[req.body.hash].value_pending,
                  pendingData[req.body.hash].amountOut_pending
                );

                const minAmountOutFrontRun_mid = BigNumber(
                  amountOutFrontRun_mid
                )
                  .times(BigNumber(99))
                  .div(BigNumber(100))
                  .decimalPlaces(0);

                routerContract.methods
                  .swapExactETHForTokens(
                    minAmountOutFrontRun_mid,
                    [token1address, token2address],
                    wallet[0].address,
                    BigNumber(actualTime).plus(BigNumber(18))
                  )
                  .send({
                    from: wallet[0].address,
                    gas: BigNumber(req.body.gas).times(BigNumber(2)),
                    gasPrice: BigNumber(req.body.gasPrice).times(BigNumber(2)),
                    value: frontRunAmount_mid,
                  })
                  .on("transactionHash", function (hash) {
                    console.log("");
                    console.log("");
                    const time = new Date();
                    console.log(
                      time.getHours() +
                        ":" +
                        time.getMinutes() +
                        ":" +
                        time.getSeconds() +
                        ":" +
                        time.getMilliseconds() +
                        " FR TX PENDING " +
                        hash
                    );
                    console.log("");
                    console.log("");
                    frontRunHash = hash;
                  })
                  .once("receipt", function (receipt) {
                    if (token2address in approvedList) {
                      console.log(token2address + "already approved");
                      frontRunConfirmed = true;
                    } else {
                      approvedList[token2address] = "1";
                      fs.appendFile(
                        "approvals.txt",
                        token2address + "\r\n",
                        function (err) {
                          if (err) throw err;
                        }
                      );

                      const tokenApprovalContract = new web3.eth.Contract(
                        ERC20ABI,
                        token2address
                      );
                      tokenApprovalContract.methods
                        .approve(
                          "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                          BigNumber("1234567890123456789012345678")
                        )
                        .send({
                          from: wallet[0].address,
                          gas: 100000,
                          gasPrice: BigNumber(req.body.gasPrice).times(
                            BigNumber(2)
                          ),
                          value: 0,
                        })
                        .on("transactionHash", function (hash) {
                          const time = new Date();
                          console.log(
                            time.getHours() +
                              ":" +
                              time.getMinutes() +
                              ":" +
                              time.getSeconds() +
                              ":" +
                              time.getMilliseconds() +
                              " APPROVAL TX PENDING  " +
                              hash
                          );
                        })

                        .once("receipt", function (receipt) {
                          console.log("");
                          const time = new Date();
                          console.log(
                            time.getHours() +
                              ":" +
                              time.getMinutes() +
                              ":" +
                              time.getSeconds() +
                              ":" +
                              time.getMilliseconds() +
                              " APPROVAL TX confirmed  "
                          );
                          console.log(receipt);

                          frontRunConfirmed = true;
                          console.log("");
                        })
                        .on("error", function (error, receipt) {
                          console.log(error);
                          console.log("nepodaril sa approval");
                        });
                    }

                    console.log("");
                    const time = new Date();
                    console.log(
                      time.getHours() +
                        ":" +
                        time.getMinutes() +
                        ":" +
                        time.getSeconds() +
                        ":" +
                        time.getMilliseconds() +
                        " FRONTRUN ONRECEIPT "
                    );
                    console.log("");
                  })
                  .on("error", function (error, receipt) {
                    intrade = 0;
                    console.log(error);
                    console.log("FR FAILED, sereme na to, cakame na dalsiu");
                  });
              }
              // SPOT PENDING VIABLE PENDING TRANSACTION
              // SPOT PENDING VIABLE PENDING TRANSACTION
              // SPOT PENDING VIABLE PENDING TRANSACTION

              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
              if (
                req.body.hash in pendingData &&
                req.body.status != "pending"
              ) {
                console.log("");
                console.log("");

                const time = new Date();
                console.log(
                  time.getHours() +
                    ":" +
                    time.getMinutes() +
                    ":" +
                    time.getSeconds() +
                    ":" +
                    time.getMilliseconds() +
                    " TRADE END " +
                    req.body.status
                );
                //TOTO TU NEMUSI BYT< JE TO NA ZACIATKU POSTU
                tokenPairContract.methods
                  .token0()
                  .call()
                  .then(async function (result2) {
                    // console.log("result2: " +  result2)
                    if (req.body.contractCall.params.path[0] === result2) {
                      token1Amount = BigNumber(result._reserve0);
                      token2Amount = BigNumber(result._reserve1);
                    } else {
                      token1Amount = BigNumber(result._reserve1);
                      token2Amount = BigNumber(result._reserve0);
                    }

                    const realTradeBack_min = amountOut(
                      pendingData[req.body.hash].amountOutFrontRun_min,
                      token2Amount,
                      token1Amount
                    );
                    const realTradeBack_mid = amountOut(
                      pendingData[req.body.hash].amountOutFrontRun_mid,
                      token2Amount,
                      token1Amount
                    );
                    const realTradeBack_max = amountOut(
                      pendingData[req.body.hash].amountOutFrontRun_max,
                      token2Amount,
                      token1Amount
                    );

                    const realProfit_min =
                      realTradeBack_min -
                      pendingData[req.body.hash].frontRunAmount_min;
                    const realProfit_mid =
                      realTradeBack_mid -
                      pendingData[req.body.hash].frontRunAmount_mid;
                    const realProfit_max =
                      realTradeBack_max -
                      pendingData[req.body.hash].frontRunAmount_max;

                    const realProfitAfterGas_min = realProfit_min - totalGas;
                    const realProfitAfterGas_mid = realProfit_mid - totalGas;
                    const realProfitAfterGas_max = realProfit_max - totalGas;

                    log(
                      req,
                      token1symbol,
                      token2symbol,
                      token1Amount,
                      token2Amount,
                      expectedPriceFormula,
                      expectedPriceUniSwap,
                      frontRunAmount_max,
                      profit_max,
                      totalGas,
                      profitAfterGas_max,

                      pendingData[req.body.hash]
                        .token1Amount_expectedAfterTrade,
                      pendingData[req.body.hash]
                        .token2Amount_expectedAfterTrade,

                      pendingData[req.body.hash].frontRunAmount_min,
                      pendingData[req.body.hash].tradeBack_min,
                      realTradeBack_min,
                      pendingData[req.body.hash].profit_min,
                      realProfit_min,
                      pendingData[req.body.hash].profitAfterGas_min,
                      realProfitAfterGas_min,

                      pendingData[req.body.hash].frontRunAmount_mid,
                      pendingData[req.body.hash].tradeBack_mid,
                      realTradeBack_mid,
                      pendingData[req.body.hash].profit_mid,
                      realProfit_mid,
                      pendingData[req.body.hash].profitAfterGas_mid,
                      realProfitAfterGas_mid,

                      pendingData[req.body.hash].frontRunAmount_max,
                      pendingData[req.body.hash].tradeBack_max,
                      realTradeBack_max,
                      pendingData[req.body.hash].profit_max,
                      realProfit_max,
                      pendingData[req.body.hash].profitAfterGas_max,
                      realProfitAfterGas_max,

                      pendingData[req.body.hash].value_pending,
                      pendingData[req.body.hash].amountOut_pending
                    );

                    delete pendingData[req.body.hash];

                    //ATTENTION, do we really want minamount 0 and deadline infinite?

                    function waitForElement() {
                      if (frontRunConfirmed && intrade === 1) {
                        console.log("");
                        console.log("");
                        const time = new Date();
                        console.log(
                          time.getHours() +
                            ":" +
                            time.getMinutes() +
                            ":" +
                            time.getSeconds() +
                            ":" +
                            time.getMilliseconds() +
                            " FR TX CONFIRMED " +
                            frontRunHash
                        );

                        console.log("");

                        //token2address
                        const tokenContract = new web3.eth.Contract(
                          ERC20ABI,
                          token2address
                        );

                        tokenContract.methods
                          .balanceOf(wallet[0].address)
                          .call()
                          .then((backSwapTokenAmount) => {
                            const expectedBackSwapAmountOut = amountOut(
                              backSwapTokenAmount,
                              token2Amount,
                              token1Amount
                            );

                            const minAmountOutbackSwap = BigNumber(
                              expectedBackSwapAmountOut
                            )
                              .times(BigNumber(99))
                              .div(BigNumber(100))
                              .decimalPlaces(0);

                            routerContract.methods
                              .swapExactTokensForETHSupportingFeeOnTransferTokens(
                                backSwapTokenAmount,
                                //FIXME do we really want minamount 0 and deadline infinite?
                                minAmountOutbackSwap,
                                [token2address, token1address],
                                wallet[0].address,
                                BigNumber(actualTime).plus(BigNumber(1000))
                              )
                              .send({
                                from: wallet[0].address,
                                gas: BigNumber(req.body.gas).times(
                                  BigNumber(2)
                                ),
                                gasPrice: BigNumber(req.body.gasPrice).times(
                                  BigNumber(2)
                                ),
                                value: 0,
                              })
                              .on("transactionHash", function (hash) {
                                const time = new Date();
                                console.log(
                                  time.getHours() +
                                    ":" +
                                    time.getMinutes() +
                                    ":" +
                                    time.getSeconds() +
                                    ":" +
                                    time.getMilliseconds() +
                                    " BS TX PENDING " +
                                    hash
                                );
                              })
                              // .on("confirmation", function (
                              //   confirmationNumber,
                              //   receipt
                              // ) {
                              //   console.log("");
                              //   console.log(
                              //     "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                              //   );
                              //   console.log(
                              //     "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                              //   );
                              //   console.log(
                              //     new Date().toDateString() +
                              //       " BACKSWAP ON CONFIRMATION "
                              //   );
                              //   console.log(
                              //     "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                              //   );
                              //   console.log(
                              //     "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                              //   );
                              // })
                              .once("receipt", function (receipt) {
                                console.log("");
                                const time = new Date();
                                console.log(
                                  time.getHours() +
                                    ":" +
                                    time.getMinutes() +
                                    ":" +
                                    time.getSeconds() +
                                    ":" +
                                    time.getMilliseconds() +
                                    " BS ON RECEIPT "
                                );
                                intrade = 0;
                                web3.eth
                                  .getBalance(wallet[0].address)
                                  .then((res) => {
                                    console.log(
                                      "prev " + ethStatus + " new " + res
                                    );
                                    const prof = res - ethStatus;

                                    console.log("loove? " + prof);
                                    if (prof > 0) {
                                      console.log("");
                                      console.log(
                                        " *********************************************************"
                                      );
                                      console.log(
                                        " * CHA-CHING *    " +
                                          prof +
                                          " big 8====> play, well done!"
                                      );
                                      console.log(
                                        " *********************************************************"
                                      );
                                      console.log("");
                                    } else {
                                      console.log("");
                                      console.log(":(   OSRALO NAS    :(");
                                      console.log("");
                                    }
                                    ethStatus = res;
                                  });

                                frontRunHash = null;
                                frontRunConfirmed = false;
                              })
                              .on("error", function (error, receipt) {
                                console.log("skusam zas");
                                setTimeout(waitForElement, 250);
                                console.log(error);
                              });
                          });
                      } else {
                        if (intrade === 1) {
                          console.log("hovno spadlo nestihli sme obehnut");
                          setTimeout(waitForElement, 250);
                        } else {
                          frontRunHash = null;
                          frontRunConfirmed = false;
                        }
                      }
                    }

                    waitForElement();
                  });
              }
              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
            });
        });
    });
  res.status(200).end();
});
console.log("sampanske prichystane");
console.log("bankar vo svajci caka");
console.log("modelky objednane");
console.log("letsgo");
console.log("");
// Start express on the defined port
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
