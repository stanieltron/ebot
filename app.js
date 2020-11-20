// Require express and body-parser
import express from "express";
import util from "util";

import bodyParser from "body-parser";
import Web3 from "web3";
import fs from "fs";
//import BigNumber from "big-integer";
import _ from "lodash";
import lineReader from "line-reader";

import UniswapFactoryABI from "./uniswapFactoryAbi.js";
import UniswapTokenPairABI from "./uniswapTokenPairABI.js";
import UniswapTokenABI from "./uniswapTokenABI.js";
import UniswapRouterABI from "./uniswapRouterABI.js";
import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";

import LogAll from "./logAll.js";

const app = express();
const PORT = 3000;
app.use(bodyParser.json());

import { createRequire } from "module";
const require = createRequire(import.meta.url);

const { exec } = require("child_process");

var web3 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

var web3Test = new Web3(
  "https://ropsten.infura.io/v3/4f953b391a9d45f3b47321b892c1aea6"
);

web3.eth.getBlock(11293525).then((result) => {
  console.log("mam blok");
  for (let i = 0; i < result.transactions.length; i++) {
    web3.eth.getTransaction(result.transactions[i]).then((result2) => {
      console.log(
        i + " " + result2.hash + " " + result2.value + " " + result2.gasPrice
      );
    });
  }
});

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
//console.log(keystoreArray);
let wallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password);

/////////////////////

var approvedList = {};
lineReader.eachLine("approvals.txt", function (line) {
  approvedList[line] = "1";
});

let allowedTokens = JSON.parse(fs.readFileSync("tokens.json"));

const factoryContract = new web3.eth.Contract(
  UniswapFactoryABI, // import the contracts's ABI and use it here
  "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f"
);
const routerContract = new web3.eth.Contract(
  UniswapRouterABI,
  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
);

// PENDING PHASE FILLED IN VARIABLES
const pendingData = {};
const pendingTXs = {};

const slipFR_expected = 1;
const slipFR_allowed = 1;
const slipBS_expected = 1;
const slipBS_allowed = 1;

const frontRunAmountMaxMultiplier = 0.9;
const frontRunAmountMinMultiplier = 0.4;

var intrade = 0;
var counter = 0;
var frontRunHash = null;
var frontRunConfirmed = false;
var ethStatus = 0;

web3.eth.getBalance(wallet[0].address).then((res) => {
  ethStatus = res;
});

// var hovno = {};
// hovno["a"] = {
//   b: 1,
//   c: 2,
// };
// var g = "a";
// _.set(hovno, g + ".c", 1);

// if (hovno.a.c === 1) {
//   console.log("aano");
// }

const max_frontRunAmount = (amountI, reserveI, reserveOu, minAmountOu) => {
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

  const D = D1.plus(D2).minus(D3).minus(D4).plus(D5);
  const SqrtD = D.sqrt();
  const AC_4 = BigNumber(1994000).times(BigNumber(minAmountOut));
  const maxFrontRunAmount = B.plus(SqrtD).div(AC_4);
  // const maxFrontRunAmount = (-B + Math.sqrt(D)) / AC_4;

  return BigNumber(maxFrontRunAmount);
};

const expectedProfit = (
  amountIn_frontru,
  amountIn_trad,
  reserveI,
  reserveOu,
  slipFRn,
  slipBSn
) => {
  const amountIn_frontrun = BigNumber(amountIn_frontru);
  const amountIn_trade = BigNumber(amountIn_trad);
  const reserveIn = BigNumber(reserveI);
  const reserveOut = BigNumber(reserveOu);
  const slipFR = BigNumber(slipFRn);
  const slipBS = BigNumber(slipBSn);

  const amountOut_frontrun_num = amountIn_frontrun
    .times(BigNumber("997"))
    .times(reserveOut);
  const amountOut_frontrun_denom = reserveIn
    .times(BigNumber(1000))
    .plus(amountIn_frontrun.times(BigNumber(997)));
  const amountOut_frontrun = amountOut_frontrun_num.div(
    amountOut_frontrun_denom
  );

  const amountOut_frontrun_withSlip = amountOut_frontrun
    .times(BigNumber(100).minus(BigNumber(slipFR)))
    .div(BigNumber(100));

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

  const amountOut_tradeBack_num = amountOut_frontrun_withSlip
    .times(BigNumber("997"))
    .times(reserveIn_AT);
  const amountOut_tradeBack_denom = reserveOut_AT
    .times(BigNumber(1000))
    .plus(amountOut_frontrun_withSlip.times(BigNumber(997)));
  const amountOut_tradeBack = amountOut_tradeBack_num.div(
    amountOut_tradeBack_denom
  );

  const amountOut_tradeBack_withSlip = amountOut_tradeBack
    .times(BigNumber(100).minus(BigNumber(slipBS)))
    .div(BigNumber(100));

  const expectedProfit = amountOut_tradeBack_withSlip
    .minus(amountIn_frontrun)
    .decimalPlaces(0);

  return BigNumber(expectedProfit);
};

const amountOut = (amountIn, reserveIn, reserveOut, slip) => {
  const amountOut = BigNumber(amountIn)
    .times(BigNumber(997))
    .times(BigNumber(reserveOut))
    .div(
      BigNumber(reserveIn)
        .times(BigNumber(1000))
        .plus(BigNumber(amountIn).times(BigNumber(997)))
    );

  const amountOut_withSlip = amountOut
    .times(BigNumber(100).minus(BigNumber(slip)))
    .div(BigNumber(100))
    .decimalPlaces(0);
  return amountOut_withSlip;
};

app.post("/hook", async (req, res) => {
  counter++;

  const spotDate = new Date();
  const spotTime =
    spotDate.getHours() +
    ":" +
    spotDate.getMinutes() +
    ":" +
    spotDate.getSeconds() +
    ":" +
    spotDate.getMilliseconds();

  var token1symbol = "";
  var token2symbol = "";

  var token1 = "";

  var token1Amount = 0;
  var token2Amount = 0;

  const amountIn = BigNumber(req.body.value);

  var pairAddress = "";
  const token1address = req.body.contractCall.params.path[0];
  const token2address = req.body.contractCall.params.path[1];
  const tokenAllowed = allowedTokens.includes(token2address.toLowerCase())
    ? "YES"
    : "NO";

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
                token1 = "firstInReserves";
                token1Amount = BigNumber(result._reserve0);
                token2Amount = BigNumber(result._reserve1);
              } else {
                token1 = "secondInReserves";
                token1Amount = BigNumber(result._reserve1);
                token2Amount = BigNumber(result._reserve0);
              }

              const expectedPriceFormula = amountOut(
                req.body.value,
                token1Amount,
                token2Amount,
                0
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

              var frontRunAmount_max = BigNumber(0);
              if (req.body.contractCall.params.amountOutMin) {
                frontRunAmount_max = max_frontRunAmount(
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
                token2Amount,
                0,
                0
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
                token2Amount,
                0,
                0
              );

              var frontRunAmount_top = BigNumber(frontRunAmount_min).plus(
                BigNumber(frontRunAmount_max)
                  .minus(BigNumber(frontRunAmount_min))
                  .times(BigNumber(frontRunAmountMaxMultiplier))
              );

              var frontRunAmount_bottom = BigNumber(frontRunAmount_min).plus(
                BigNumber(frontRunAmount_max)
                  .minus(BigNumber(frontRunAmount_min))
                  .times(BigNumber(frontRunAmountMinMultiplier))
              );

              var frontRunAmount_final = 0;
              //DOUBLE CHECK
              if (
                BigNumber(ethStatus)
                  .minus(BigNumber(100000000000000000))
                  .isGreaterThan(BigNumber(frontRunAmount_top))
              ) {
                frontRunAmount_final = BigNumber(
                  frontRunAmount_top
                ).decimalPlaces(0);
              } else if (
                BigNumber(ethStatus)
                  .minus(BigNumber(100000000000000000))
                  .isGreaterThan(BigNumber(frontRunAmount_bottom))
              ) {
                frontRunAmount_final = BigNumber(ethStatus).minus(
                  BigNumber(100000000000000000).decimalPlaces(0)
                );
              } else {
                frontRunAmount_final = 0;
              }

              const profit_bottom = expectedProfit(
                frontRunAmount_bottom,
                amountIn,
                token1Amount,
                token2Amount,
                slipFR_expected,
                slipBS_expected
              );

              const profit_final = expectedProfit(
                frontRunAmount_final,
                amountIn,
                token1Amount,
                token2Amount,
                slipFR_expected,
                slipBS_expected
              );

              const profit_top = expectedProfit(
                frontRunAmount_top,
                amountIn,
                token1Amount,
                token2Amount,
                slipFR_expected,
                slipBS_expected
              );

              const profitAfterGas_max = profit_max - totalGas;
              const profitAfterGas_min = profit_min - totalGas;
              const profitAfterGas_bottom = profit_bottom - totalGas;
              const profitAfterGas_final =
                frontRunAmount_final > 0 ? profit_final - totalGas : 0;
              const profitAfterGas_top = profit_top - totalGas;

              const minAmountOutFrontRun_final = amountOut(
                frontRunAmount_final,
                token1Amount,
                token2Amount,
                1
              );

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

              //console.log("");

              if (intrade === 0 && req.body.status === "pending") {
                console.log(
                  "--------------------------------------------------------------------------------------"
                );
                console.log(
                  counter +
                    " " +
                    spotTime +
                    " E: " +
                    BigNumber(req.body.value).div(
                      BigNumber(1000000000000000000)
                    ) +
                    " " +
                    req.body.status +
                    " " +
                    req.body.hash
                );
                // console.log(counter + " " + token1symbol + " " + token2symbol);
                // console.log("");
                console.log("eth na penazenke " + ethStatus);
                // console.log("INTRADE: " + intrade);
                // console.log("status: " + req.body.status);
                // console.log("notExpired: " + notExpired);
                console.log("");

                // console.log(
                //   "frontRunAmount_min       " +
                //     BigNumber(frontRunAmount_min).div(
                //       BigNumber("1000000000000000000")
                //     )
                // );
                // console.log(
                //   "frontRunAmount_bottom    " +
                //     BigNumber(frontRunAmount_bottom).div(
                //       BigNumber("1000000000000000000")
                //     )
                // );
                // console.log(
                //   "frontRunAmount_final     " +
                //     BigNumber(frontRunAmount_final).div(
                //       BigNumber("1000000000000000000")
                //     )
                // );
                // console.log(
                //   "frontRunAmount_top       " +
                //     BigNumber(frontRunAmount_top).div(
                //       BigNumber("1000000000000000000")
                //     )
                // );

                // console.log("");
                // console.log(
                //   "profitAfterGas_min NS    " +
                //     BigNumber(profitAfterGas_min).div(
                //       BigNumber("1000000000000000000")
                //     )
                // );
                // console.log(
                //   "profitAfterGas_bottom WS " +
                //     BigNumber(profitAfterGas_bottom).div(
                //       BigNumber("1000000000000000000")
                //     )
                // );
                // console.log(
                //   "profitAfterGas_final WS  " +
                //     BigNumber(profitAfterGas_bottom).div(
                //       BigNumber("1000000000000000000")
                //     )
                // );
                // console.log(
                //   "profitAfterGas_top WS    " +
                //     BigNumber(profitAfterGas_bottom).div(
                //       BigNumber("1000000000000000000")
                //     )
                // );
                // console.log(
                //   "profitAfterGas_max NS    " +
                //     BigNumber(profitAfterGas_max).div(
                //       BigNumber("1000000000000000000")
                //     )
                // );

                // console.log("");
                // console.log(
                //   "minAmountOutBuffer " + BigNumber(minAmountOutBuffer)
                // );
                // console.log("");

                if (BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0))) {
                  console.log(
                    "frontRunAmount_max          OK " +
                      BigNumber(frontRunAmount_max).div(
                        BigNumber("1000000000000000000")
                      )
                  );
                  if (
                    BigNumber(profitAfterGas_max).isGreaterThan(BigNumber(0))
                  ) {
                    console.log(
                      "profitAfterGas_max          OK " +
                        BigNumber(profitAfterGas_max).div(
                          BigNumber("1000000000000000000")
                        )
                    );
                    if (
                      BigNumber(profitAfterGas_bottom).isGreaterThan(
                        BigNumber(0)
                      )
                    ) {
                      console.log(
                        "profitAfterGas_bottom        OK " +
                          BigNumber(profitAfterGas_bottom).div(
                            BigNumber("1000000000000000000")
                          )
                      );
                      if (
                        BigNumber(profitAfterGas_final).isGreaterThan(
                          BigNumber(0)
                        )
                      ) {
                        console.log(
                          "profitAfterGas_final         OK " +
                            BigNumber(profitAfterGas_final).div(
                              BigNumber("1000000000000000000")
                            )
                        );

                        if (
                          allowedTokens.includes(token2address.toLowerCase())
                        ) {
                          if (notExpired) {
                          } else {
                            console.log("EVERYTHING OK - EXPIRED");
                          }
                        } else {
                          console.log("EVERYTHING OK - TOKEN POFIDERNY");
                        }
                      } else {
                        console.log(
                          "if we had " +
                            frontRunAmount_bottom +
                            " we could expect prof with slip " +
                            BigNumber(profitAfterGas_bottom).div(
                              BigNumber("1000000000000000000")
                            )
                        );
                        console.log(
                          "if we had " +
                            frontRunAmount_top +
                            " we could expect prof with slip " +
                            BigNumber(profitAfterGas_top).div(
                              BigNumber("1000000000000000000")
                            )
                        );
                      }
                    } else {
                      console.log(
                        "profitAfterGas_bottom      NOT OK " +
                          BigNumber(profitAfterGas_bottom).div(
                            BigNumber("1000000000000000000")
                          )
                      );
                    }
                  } else {
                    console.log(
                      "profitAfterGas_max         NOT OK " +
                        BigNumber(profitAfterGas_max).div(
                          BigNumber("1000000000000000000")
                        )
                    );
                  }
                } else {
                  console.log(
                    "frontRunAmount_max         NOT OK " +
                      BigNumber(frontRunAmount_max).div(
                        BigNumber("1000000000000000000")
                      )
                  );
                }

                // if (intrade === 0) {
                //   console.log("intrade                      OK");
                // } else {
                //   console.log("intrade                      NOT OK");
                // }

                // if (req.body.status === "pending") {
                //   console.log("pending                      OK");
                // } else {
                //   console.log("pending                      NOT OK");
                // }

                // if (notExpired) {
                //   console.log("notExpired                   OK");
                // } else {
                //   console.log("notExpired                   NOT OK");
                // }
                // console.log("");
                // if (
                //   BigNumber(frontRunAmount_bottom).isGreaterThan(BigNumber(0))
                // ) {
                //   console.log("frontRunAmount_bottom        OK");
                // } else {
                //   console.log("frontRunAmount_bottom        NOT OK");
                // }

                // if (BigNumber(frontRunAmount_top).isGreaterThan(BigNumber(0))) {
                //   console.log("frontRunAmount_top           OK");
                // } else {
                //   console.log("frontRunAmount_top           NOT OK");
                // }

                // console.log("");
                // if (BigNumber(profitAfterGas_min).isGreaterThan(BigNumber(0))) {
                //   console.log("profitAfterGas_min           OK");
                // } else {
                //   console.log("profitAfterGas_min           NOT OK");
                // }
                // if (
                //   BigNumber(profitAfterGas_bottom).isGreaterThan(BigNumber(0))
                // ) {
                //   console.log("profitAfterGas_bottom        OK");
                // } else {
                //   console.log("profitAfterGas_bottom        NOT OK");
                // }
                // if (
                //   BigNumber(profitAfterGas_final).isGreaterThan(BigNumber(0))
                // ) {
                //   console.log("profitAfterGas_final         OK");
                // } else {
                //   console.log("profitAfterGas_final         NOT OK");
                // }
                // if (BigNumber(profitAfterGas_top).isGreaterThan(BigNumber(0))) {
                //   console.log("profitAfterGas_top           OK");
                // } else {
                //   console.log("profitAfterGas_top           NOT OK");
                // }

                // console.log("");
                // if (
                //   BigNumber(minAmountOutBuffer).isGreaterThan(BigNumber(0.8))
                // ) {
                //   console.log("minAmountOutBuffer           OK");
                // } else {
                //   console.log("minAmountOutBuffer           NOT OK");
                // }

                // if (allowedTokens.includes(token2address.toLowerCase())) {
                //   console.log("trusted token                OK");
                // } else {
                //   console.log("trusted token                NOT OK");
                // }
                console.log("");

                console.log(
                  "--------------------------------------------------------------------------------------"
                );
              } else {
                if (
                  intrade === 1 &&
                  req.body.status === "pending" &&
                  notExpired &&
                  BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0)) &&
                  BigNumber(profitAfterGas_max).isGreaterThan(BigNumber(0)) &&
                  BigNumber(profitAfterGas_bottom).isGreaterThan(
                    BigNumber(0)
                  ) &&
                  BigNumber(profitAfterGas_final).isGreaterThan(BigNumber(0)) &&
                  BigNumber(minAmountOutBuffer).isGreaterThan(BigNumber(0.8)) &&
                  allowedTokens.includes(token2address.toLowerCase())
                ) {
                  console.log(req.body.hash + " MISSED - IN TRADE");
                } else {
                  console.log(".");
                }
              }

              if (req.body.status === "pending") {
                pendingData[req.body.hash] = {
                  token1symbol: token1symbol,
                  token2symbol: token2symbol,
                  token1Amount_pending: token1Amount,
                  token2Amount_pending: token2Amount,
                  totalGas: totalGas,
                  frontRunAmount_min: frontRunAmount_min,
                  frontRunAmount_bottom: frontRunAmount_bottom,
                  frontRunAmount_final: frontRunAmount_final,
                  frontRunAmount_top: frontRunAmount_top,
                  frontRunAmount_max: frontRunAmount_max,

                  profitAfterGas_min: profitAfterGas_min,
                  profitAfterGas_bottom: profitAfterGas_bottom,
                  profitAfterGas_final: profitAfterGas_final,
                  profitAfterGas_top: profitAfterGas_top,
                  profitAfterGas_max: profitAfterGas_max,

                  acceptable: 0,
                };
              }

              // SPOT VIABLE PENDING TRANSACTION
              // SPOT VIABLE PENDING TRANSACTION
              // SPOT VIABLE PENDING TRANSACTION

              if (
                intrade === 0 &&
                req.body.status === "pending" &&
                notExpired &&
                BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0)) &&
                BigNumber(profitAfterGas_max).isGreaterThan(BigNumber(0)) &&
                BigNumber(profitAfterGas_bottom).isGreaterThan(BigNumber(0)) &&
                BigNumber(profitAfterGas_final).isGreaterThan(BigNumber(0)) &&
                BigNumber(minAmountOutBuffer).isGreaterThan(BigNumber(0.8)) &&
                allowedTokens.includes(token2address.toLowerCase())
              ) {
                const startTime = new Date();
                intrade = 1;
                var reqbodyhash = req.body.hash;
                _.set(pendingData, reqbodyhash + ".acceptable", 1);
                console.log("");
                console.log("");

                web3.eth.getBlockNumber().then((blockNumber) => {
                  fs.appendFile(
                    "priceLog.csv",
                    startTime.getHours() +
                      ":" +
                      startTime.getMinutes() +
                      ":" +
                      startTime.getSeconds() +
                      ":" +
                      startTime.getMilliseconds() +
                      "," +
                      blockNumber +
                      "," +
                      token1Amount +
                      "," +
                      token2Amount +
                      "," +
                      token2address +
                      "," +
                      "Trade Start" +
                      "," +
                      req.body.hash +
                      "\r\n",
                    function (err) {
                      if (err) throw err;
                    }
                  );
                });

                function pricelog() {
                  if (intrade === 1) {
                    const time = new Date();

                    var r1 = 0;
                    var r2 = 0;

                    tokenPairContract.methods
                      .getReserves()
                      .call()
                      .then(async function (result) {
                        tokenPairContract.methods
                          .token0()
                          .call()
                          .then(async function (result2) {
                            if (
                              req.body.contractCall.params.path[0] === result2
                            ) {
                              r1 = BigNumber(result._reserve0);
                              r2 = BigNumber(result._reserve1);
                            } else {
                              r1 = BigNumber(result._reserve1);
                              r2 = BigNumber(result._reserve0);
                            }
                            web3.eth.getBlockNumber().then((blockNumber) => {
                              fs.appendFile(
                                "priceLog.csv",
                                time.getHours() +
                                  ":" +
                                  time.getMinutes() +
                                  ":" +
                                  time.getSeconds() +
                                  ":" +
                                  time.getMilliseconds() +
                                  "," +
                                  blockNumber +
                                  "," +
                                  r1 +
                                  "," +
                                  r2 +
                                  "," +
                                  token2address +
                                  "," +
                                  "\r\n",
                                function (err) {
                                  if (err) throw err;
                                }
                              );
                            });
                          });
                      });
                    setTimeout(pricelog, 1000);
                  }
                }

                pricelog();

                exec("start redalert.mp3", (error, stdout, stderr) => {});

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
                    frontRunAmount_final +
                    " " +
                    BigNumber(frontRunAmount_final).div(
                      BigNumber(1000000000000000000)
                    ) +
                    " dufajme v " +
                    profitAfterGas_final +
                    " " +
                    BigNumber(profitAfterGas_final).div(
                      BigNumber(1000000000000000000)
                    )
                );

                var exp = amountOut(
                  frontRunAmount_final,
                  token1Amount,
                  token2Amount,
                  0
                );
                var ninty = BigNumber(exp)
                  .times(BigNumber(99))
                  .div(BigNumber(100));
                console.log(
                  "minAmount: " +
                    minAmountOutFrontRun_final +
                    " " +
                    exp +
                    " " +
                    ninty
                );
                console.log("");

                routerContract.methods
                  .swapExactETHForTokens(
                    minAmountOutFrontRun_final,
                    [token1address, token2address],
                    wallet[0].address,
                    BigNumber(actualTime).plus(BigNumber(18))
                  )
                  .send({
                    from: wallet[0].address,
                    gas: BigNumber(req.body.gas).times(BigNumber(2)),
                    gasPrice: BigNumber(req.body.gasPrice).times(BigNumber(2)),
                    value: frontRunAmount_final,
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
                    web3.eth.getBlockNumber().then((blockNumber) => {
                      fs.appendFile(
                        "priceLog.csv",
                        time.getHours() +
                          ":" +
                          time.getMinutes() +
                          ":" +
                          time.getSeconds() +
                          ":" +
                          time.getMilliseconds() +
                          "," +
                          blockNumber +
                          "," +
                          token1Amount +
                          "," +
                          token2Amount +
                          "," +
                          token2address +
                          "," +
                          " FR TX HASH" +
                          "," +
                          hash +
                          "\r\n",
                        function (err) {
                          if (err) throw err;
                        }
                      );
                    });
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
                    web3.eth.getBlockNumber().then((blockNumber) => {
                      fs.appendFile(
                        "priceLog.csv",
                        time.getHours() +
                          ":" +
                          time.getMinutes() +
                          ":" +
                          time.getSeconds() +
                          ":" +
                          time.getMilliseconds() +
                          "," +
                          blockNumber +
                          "," +
                          token1Amount +
                          "," +
                          token2Amount +
                          "," +
                          token2address +
                          "," +
                          "FRONTRUN ONRECEIPT" +
                          "," +
                          "\r\n",
                        function (err) {
                          if (err) throw err;
                        }
                      );
                    });
                    console.log("");
                  })
                  .on("error", function (error, receipt) {
                    intrade = 0;
                    const time = new Date();

                    console.log(error);
                    console.log(
                      time.getHours() +
                        ":" +
                        time.getMinutes() +
                        ":" +
                        time.getSeconds() +
                        ":" +
                        time.getMilliseconds() +
                        "FR FAILED, sereme na to, cakame na dalsiu"
                    );
                    web3.eth.getBlockNumber().then((blockNumber) => {
                      fs.appendFile(
                        "priceLog.csv",
                        time.getHours() +
                          ":" +
                          time.getMinutes() +
                          ":" +
                          time.getSeconds() +
                          ":" +
                          time.getMilliseconds() +
                          "," +
                          blockNumber +
                          "," +
                          token1Amount +
                          "," +
                          token2Amount +
                          "," +
                          token2address +
                          "," +
                          "FR FAILED" +
                          "\r\n",
                        function (err) {
                          if (err) throw err;
                        }
                      );
                    });
                  });
              }
              // SPOT PENDING VIABLE PENDING TRANSACTION
              // SPOT PENDING VIABLE PENDING TRANSACTION
              // SPOT PENDING VIABLE PENDING TRANSACTION

              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
              if (req.body.hash in pendingData) {
                if (
                  pendingData[req.body.hash].acceptable === 1 &&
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

                  web3.eth.getBlockNumber().then((blockNumber) => {
                    fs.appendFile(
                      "priceLog.csv",
                      time.getHours() +
                        ":" +
                        time.getMinutes() +
                        ":" +
                        time.getSeconds() +
                        ":" +
                        time.getMilliseconds() +
                        "," +
                        blockNumber +
                        "," +
                        token1Amount +
                        "," +
                        token2Amount +
                        "," +
                        token2address +
                        "," +
                        "TRADE END " +
                        "\r\n",
                      function (err) {
                        if (err) throw err;
                      }
                    );
                  });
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
                          tokenPairContract.methods
                            .getReserves()
                            .call()
                            .then(async function (result) {
                              if (token1 === "firstInReserves") {
                                token1Amount = BigNumber(result._reserve0);
                                token2Amount = BigNumber(result._reserve1);
                              } else {
                                token1Amount = BigNumber(result._reserve1);
                                token2Amount = BigNumber(result._reserve0);
                              }

                              //TODO - use slip in amount out, no need to calculate minAmountOutbackSwap
                              const minAmountOutbackSwap = amountOut(
                                backSwapTokenAmount,
                                token2Amount,
                                token1Amount,
                                1
                              );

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
                                  web3.eth
                                    .getBlockNumber()
                                    .then((blockNumber) => {
                                      fs.appendFile(
                                        "priceLog.csv",
                                        time.getHours() +
                                          ":" +
                                          time.getMinutes() +
                                          ":" +
                                          time.getSeconds() +
                                          ":" +
                                          time.getMilliseconds() +
                                          "," +
                                          blockNumber +
                                          "," +
                                          token1Amount +
                                          "," +
                                          token2Amount +
                                          "," +
                                          token2address +
                                          "," +
                                          "BS TX PENDING" +
                                          "," +
                                          hash +
                                          "\r\n",
                                        function (err) {
                                          if (err) throw err;
                                        }
                                      );
                                    });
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
                                      " BS ON RECEIPT "
                                  );
                                  web3.eth
                                    .getBlockNumber()
                                    .then((blockNumber) => {
                                      fs.appendFile(
                                        "priceLog.csv",
                                        time.getHours() +
                                          ":" +
                                          time.getMinutes() +
                                          ":" +
                                          time.getSeconds() +
                                          ":" +
                                          time.getMilliseconds() +
                                          "," +
                                          blockNumber +
                                          "," +
                                          token1Amount +
                                          "," +
                                          token2Amount +
                                          "," +
                                          token2address +
                                          "," +
                                          "BS ON RECEIPT" +
                                          "\r\n",
                                        function (err) {
                                          if (err) throw err;
                                        }
                                      );
                                    });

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
                }
              }
              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION

              if (req.body.hash in pendingData) {
                LogAll(
                  req,
                  pendingData[req.body.hash].token1symbol,
                  pendingData[req.body.hash].token2symbol,
                  pendingData[req.body.hash].token1Amount_pending,
                  pendingData[req.body.hash].token2Amount_pending,
                  token1Amount,
                  token2Amount,
                  pendingData[req.body.hash].totalGas,
                  pendingData[req.body.hash].frontRunAmount_min,
                  pendingData[req.body.hash].frontRunAmount_bottom,
                  pendingData[req.body.hash].frontRunAmount_final,
                  pendingData[req.body.hash].frontRunAmount_top,
                  pendingData[req.body.hash].frontRunAmount_max,

                  pendingData[req.body.hash].profitAfterGas_min,
                  pendingData[req.body.hash].profitAfterGas_bottom,
                  pendingData[req.body.hash].profitAfterGas_final,
                  pendingData[req.body.hash].profitAfterGas_top,
                  pendingData[req.body.hash].profitAfterGas_max,
                  spotTime,
                  tokenAllowed,
                  pendingData[req.body.hash].acceptable
                );
              }
              if (req.body.status != "pending") {
                delete pendingData[req.body.hash];
              }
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
