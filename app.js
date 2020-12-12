// Require express and body-parser
import express from "express";
import util from "util";

import bodyParser from "body-parser";
import Web3 from "web3";
import fs from "fs";
//import BigNumber from "big-integer";
import _ from "lodash";
import lineReader from "line-reader";
import abiDecoder from "abi-decoder";

import UniswapFactoryABI from "./uniswapFactoryAbi.js";
import UniswapTokenPairABI from "./uniswapTokenPairABI.js";
import UniswapRouterABI from "./uniswapRouterABI.js";
import UniswapTokenABI from "./uniswapTokenABI.js";

import tradehelperABI from "./contracts/swapcontract/trade_helper.abi.js";

import SushiFactoryABI from "./sushiFactoryAbi.js";
import SushiRouterABI from "./sushiRouterABI.js";

import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";

import {
  getReserves,
  expectedProfit,
  switchValue,
  switchProfit,
  max_frontRunAmount,
  amountOut,
} from "./supportFns.js";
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

var web31 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);
var web3Test = new Web3(
  "https://ropsten.infura.io/v3/4f953b391a9d45f3b47321b892c1aea6"
);

const uniRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
const sushiRouter = "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F";

/////////////////////
// wallet file password
let password = "bohatier";
let password1 = "zemepan";
// wallet reading from file
let rawdata = fs.readFileSync("wallet.json");
let keystoreArray = JSON.parse(rawdata);

let rawdata1 = fs.readFileSync("walletbs.json");
let keystoreArray1 = JSON.parse(rawdata1);
let mainWallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password);
let bsWallet = web31.eth.accounts.wallet.decrypt(keystoreArray1, password1);

/////////////////////

var approvedList = {};
lineReader.eachLine("approvals.txt", function (line) {
  approvedList[line] = "1";
});
let allowedTokens = JSON.parse(fs.readFileSync("tokens.json"));

const KONTRAKTADRESA = "0x9346989Fe321c0bbD1e17E0176ac51e9CFcea700";

const Kontrakt = new web3.eth.Contract(tradehelperABI, KONTRAKTADRESA);
const Kontrakt1 = new web31.eth.Contract(tradehelperABI, KONTRAKTADRESA);

// PENDING PHASE FILLED IN VARIABLES
const pendingData = {};
const pendingTXs = {};

const slipFR_expected = 2;
const slipFR_allowed = 2;
const slipBS_expected = 0.5;
const slipBS_allowed = 1;

const frontRunAmountMaxMultiplier = 0.9;
const frontRunAmountMinMultiplier = 0.4;

var intrade = 0;
var counter = 0;

var ethStatus = 0;
web3.eth.getBalance(mainWallet[0].address).then((res) => {
  ethStatus = res;
});

console.log(
  BigNumber(new Date().getTime()).dividedToIntegerBy(BigNumber(1000))
);
console.log(
  BigNumber(new Date().getTime())
    .dividedToIntegerBy(BigNumber(1000))
    .plus(BigNumber(300))
);
console.log(
  BigNumber(new Date().getTime())
    .dividedToIntegerBy(BigNumber(1000))
    .plus(BigNumber(300))
);
////////////////////////////////////////////////////////// GETTING TX
app.post("/hook", async (req, res) => {
  counter++;
  var mode = "";
  var buymode = "";

  const spotDate = new Date();
  const spotTime =
    spotDate.getHours() +
    ":" +
    spotDate.getMinutes() +
    ":" +
    spotDate.getSeconds() +
    ":" +
    spotDate.getMilliseconds();

  if (req.body.to === uniRouter) {
    mode = 1;
    // console.log("mode " + mode);
  } else if (req.body.to === sushiRouter) {
    mode = 2;
    //  console.log("mode " + mode);
    const hexData = req.body.input;
    abiDecoder.addABI(SushiRouterABI);
    var decoded = abiDecoder.decodeMethod(hexData);

    _.set(req, "body.contractCall.contractAddress", req.body.to);
    _.set(req, "body.contractCall.methodName", decoded.name);
    _.set(
      req,
      "body.contractCall.params.amountOutMin",
      decoded.params[0].value
    );
    _.set(req, "body.contractCall.params.path", decoded.params[1].value);
    _.set(req, "body.contractCall.params.deadline", decoded.params[3].value);
  }

  if (
    req.body.contractCall.methodName !== "swapExactETHForTokens" ||
    req.body.contractCall == null ||
    req.body.contractCall === undefined
  ) {
  } else {
    const token1address = req.body.contractCall.params.path[0];
    const token2address = req.body.contractCall.params.path[1];

    const tokenAllowed = allowedTokens.includes(token2address.toLowerCase())
      ? "YES"
      : "NO";

    const reserves = await getReserves(mode, token1address, token2address);

    const pairAddress_from = reserves.pairAddress_from;
    const pairAddress_to = reserves.pairAddress_to;
    const reserve1_from = BigNumber(reserves.reserve1_from);
    const reserve2_from = BigNumber(reserves.reserve2_from);
    const reserve1_to = BigNumber(reserves.reserve1_to);
    const reserve2_to = BigNumber(reserves.reserve2_to);

    var frontRunAmount_max = BigNumber(0);
    if (req.body.contractCall.params.amountOutMin) {
      frontRunAmount_max = max_frontRunAmount(
        BigNumber(req.body.value),
        reserve1_to,
        reserve2_to,
        BigNumber(req.body.contractCall.params.amountOutMin)
      );
      frontRunAmount_max = frontRunAmount_max.decimalPlaces(0);
    }
    const expectedProfit_max = expectedProfit(
      frontRunAmount_max,
      BigNumber(req.body.value),
      reserve1_to,
      reserve2_to,
      0,
      0
    );
    const gas = BigNumber(req.body.gas);
    const gasPrice = BigNumber(req.body.gasPrice);
    var ourGasPrice = BigNumber(351000000000);
    var 
    // if (BigNumber(ourGasPrice).isGreaterThan(BigNumber(251000000000))) {
    //   ourGasPrice = BigNumber(251000000000);
    // }
    const gasFr = BigNumber(ourGasPrice).times(gas);
    const gasBs = BigNumber(50000000000).times(gas);

    const totalGas = gasFr.plus(gasBs);

    const frontRunAmount_min = BigNumber(totalGas)
      .div(BigNumber(expectedProfit_max))
      .times(BigNumber(frontRunAmount_max));

    var finalAmount = 0;

    if (ethStatus - BigNumber(totalGas) > frontRunAmount_min) {
      finalAmount = ethStatus - BigNumber(totalGas);
      if (
        ethStatus - BigNumber(totalGas) >
        frontRunAmount_max.times(BigNumber(0.9))
      ) {
        finalAmount = frontRunAmount_max.times(BigNumber(0.9)).decimalPlaces(0);
      }
    }

    const profitAfterGas_max = expectedProfit_max.minus(totalGas);

    const minAmountOut_final = amountOut(
      finalAmount,
      reserve1_to,
      reserve2_to,
      slipFR_allowed
    );

    if (
      BigNumber(frontRunAmount_max).isLessThan(BigNumber(0)) ||
      BigNumber(profitAfterGas_max).isLessThan(BigNumber(0))
    ) {
      finalAmount = 0;
    }

    var expectedProfit_final = expectedProfit(
      finalAmount,
      BigNumber(req.body.value),
      reserve1_to,
      reserve2_to,
      slipFR_expected,
      0
    );

    var expectedProfit_final_0 = expectedProfit(
      finalAmount,
      BigNumber(req.body.value),
      reserve1_to,
      reserve2_to,
      0,
      0
    );
    var expectedProfit_final_1 = expectedProfit(
      finalAmount,
      BigNumber(req.body.value),
      reserve1_to,
      reserve2_to,
      1,
      0
    );

    var profitAfterGas_final = BigNumber(expectedProfit_final).minus(totalGas);
    if (finalAmount === 0) {
      expectedProfit_final = 0;
      profitAfterGas_final = 0;
    }
    //     if (reserves.pairAddress_from === 0) {

    //     }
    // else {
    // const amountOutUni = amountOut(finalAmount,reserve1_to,reserve2_to)
    // const amountOutsushi = amountOut(finalAmount,reserve1_from,reserve2_from)
    // if (BigNumber(amountOutUni).isGreaterThan(BigNumber(amountOutsushi)){
    //   //buy from uni
    // }
    // else{
    //   //buy from sushi
    // }
    // }

    // var switchAmount = 0;
    // var profit = 0;
    // var switchAmount_fr = 0;
    // var profit_fr = 0;
    // if (reserves.pairAddress_from === 0) {
    //   console.log("pair not on sushi");
    // } else {
    //   switchAmount = switchValue(
    //     BigNumber(req.body.value),
    //     reserve1_from,
    //     reserve2_from,
    //     reserve1_to,
    //     reserve2_to,
    //     totalGas
    //   );

    //   profit = switchProfit(
    //     BigNumber(req.body.value),
    //     switchAmount,
    //     reserve1_from,
    //     reserve2_from,
    //     reserve1_to,
    //     reserve2_to
    //   );
    //   profit = profit - totalGas;

    //   switchAmount_fr = switchValue(
    //     BigNumber(frontRunAmount_max).times(BigNumber(0.9)),
    //     reserve1_from,
    //     reserve2_from,
    //     reserve1_to,
    //     reserve2_to,
    //     totalGas
    //   );

    //   profit_fr = switchProfit(
    //     BigNumber(frontRunAmount_max).times(BigNumber(0.9)),
    //     switchAmount_fr,
    //     reserve1_from,
    //     reserve2_from,
    //     reserve1_to,
    //     reserve2_to
    //   );
    //   profit = profit - totalGas;
    // }

    const deadLine = BigNumber(req.body.contractCall.params.deadline).minus(
      BigNumber(5)
    );

    const actualTime = BigNumber(new Date().getTime()).dividedToIntegerBy(
      BigNumber(1000)
    );

    const notExpired = actualTime.isLessThan(deadLine);

    if (req.body.status === "pending") {
      pendingData[req.body.hash] = {
        reserve1_from_pending: reserve1_from,
        reserve2_from_pending: reserve2_from,
        reserve1_to_pending: reserve1_to,
        reserve2_to_pending: reserve2_to,
        totalGas: totalGas,
        frontRunAmount_max: frontRunAmount_max,
        profitAfterGas_max: profitAfterGas_max,
        mode: mode,
        acceptable: 0,
      };
    }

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
          BigNumber(req.body.value).div(BigNumber(1000000000000000000)) +
          " " +
          req.body.status +
          " " +
          req.body.hash
      );

      console.log(
        "eth na penazenke " +
          BigNumber(ethStatus).div(BigNumber(1000000000000000000))
      );
      console.log(
        "frontRunAmount_max " +
          BigNumber(frontRunAmount_max).div(BigNumber(1000000000000000000))
      );
      console.log(
        "frontRunAmount_min " +
          BigNumber(frontRunAmount_min).div(BigNumber(1000000000000000000))
      );
      console.log(
        "profitAfterGas_max " +
          BigNumber(profitAfterGas_max).div(BigNumber(1000000000000000000))
      );
      console.log(
        "finalAmount " +
          BigNumber(finalAmount).div(BigNumber(1000000000000000000))
      );
      console.log(
        "expectedProfit_final " +
          BigNumber(expectedProfit_final).div(BigNumber(1000000000000000000))
      );
      console.log(
        "profitAfterGas_final " +
          BigNumber(profitAfterGas_final).div(BigNumber(1000000000000000000))
      );
      console.log(
        "token naporiadku " +
          allowedTokens.includes(token2address.toLowerCase())
      );

      console.log("");
    } else if (intrade === 1) {
      //  console.log("SME V TRADE DOPIICII");
      console.log("");
    }

    // SPOT VIABLE PENDING TRANSACTION
    // SPOT VIABLE PENDING TRANSACTION
    // SPOT VIABLE PENDING TRANSACTION

    var acc = 0;
    const fr_ok =
      BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0)) &&
      BigNumber(expectedProfit_max).isGreaterThan(BigNumber(0)) &&
      BigNumber(finalAmount).isGreaterThan(BigNumber(0)) &&
      BigNumber(profitAfterGas_final).isGreaterThan(
        BigNumber(10000000000000000)
      );
    if (
      intrade === 0 &&
      req.body.status === "pending" &&
      notExpired &&
      allowedTokens.includes(token2address.toLowerCase()) &&
      fr_ok
    ) {
      intrade = 1;
      acc = 1;
      const startTime = new Date();
      exec("start redalert.mp3", (error, stdout, stderr) => {});

      if (mode === 2) finalMode = true;
      console.log("MAME TRADE " + req.body.hash);

      console.log("R1 " + reserve1_to);
      console.log("R2 " + reserve2_to);
      console.log("finalAmount " + finalAmount);
      console.log("minAmountOut_final " + minAmountOut_final);
      console.log("ourGasPrice " + ourGasPrice);
      console.log("gasPrice " + gasPrice);
      //BACKSWAP
      // amountoutmin = amountfinal
      var tries = 0;
      if (BigNumber(gasPrice).isLessThan(BigNumber(25000000000))) {
        console.log("maly gass tradu");
        console.log("maly gass tradu");
        console.log("maly gass tradu");
        intrade = 0;
      } else if (BigNumber(gasPrice).isLessThan(BigNumber(40000000000))) {
        console.log("medzi situacia");
        Kontrakt.methods
          .dotrade(
            minAmountOut_final,
            [token1address, token2address],
            BigNumber(actualTime).plus(BigNumber(18)),
            "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
          )
          .send({
            from: mainWallet[0].address,
            gas: gas.times(BigNumber(2)),
            gasPrice: BigNumber(ourGasPrice),
            value: finalAmount,
          })
          .on("transactionHash", function (hash) {
            console.log("MAME HASH " + hash);
          })
          .on("error", function (err) {
            console.log("nepresiel FR ");
            console.log(err);
            web3.eth.getBalance(mainWallet[0].address).then((res) => {
              ethStatus = res;
              intrade = 0;
            });
          })
          .once("receipt", function (blocek) {
            console.log("MAME BLOCEK FR " + blocek);
          });

        Kontrakt1.methods
          .back(
            BigNumber(finalAmount)
              .plus(BigNumber(expectedProfit_final))
              .decimalPlaces(0),
            [token2address, token1address],
            BigNumber(new Date().getTime())
              .dividedToIntegerBy(BigNumber(1000))
              .plus(BigNumber(300)),
            "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
            BigNumber(923456789012345678901234567)
          )
          .send({
            from: bsWallet[0].address,
            gas: gas.times(BigNumber(2)),
            //  gasPrice: gasPrice.minus(BigNumber(1000000000)),
            gasPrice: BigNumber(50000000000),
            value: 0,
          })
          .on("transactionHash", function (hash) {
            console.log("MAME HASH BS" + hash);
          })
          .once("receipt", function (blocek) {
            console.log("MAME BLOCEK BS " + blocek);
            web3.eth.getBalance(mainWallet[0].address).then((res) => {
              ethStatus = res;
              intrade = 0;
            });
          })
          .on("error", function (err) {
            console.log("nevydalo");
            console.log(err);
            //loop

            const tokenContract = new web3.eth.Contract(
              ERC20ABI,
              token2address
            );
            const requiredEthAmount = BigNumber(finalAmount)
              .plus(BigNumber(totalGas))
              .plus(BigNumber(10000000000000000));

            tokenContract.methods
              .balanceOf(KONTRAKTADRESA)
              .call()
              .then((otherTokenAmount) => {
                if (BigNumber(otherTokenAmount).isGreaterThan(BigNumber(0))) {
                  const resell = (
                    otherTokenAmount,
                    requiredEthAmount,
                    token2address
                  ) => {
                    var reserve1 = 0;
                    var reserve2 = 0;

                    web3.eth.getBalance(mainWallet[0].address).then((res) => {
                      ethStatus = res;
                    });

                    const tokenPairContract_to = new web3.eth.Contract(
                      UniswapTokenPairABI, // import the contracts's ABI and use it here
                      pairAddress_to
                    );
                    /////////////////
                    // console.log("otherTokenAmount " + otherTokenAmount);
                    // console.log("requiredEthAmount " + requiredEthAmount);
                    // console.log("token2address " + token2address);
                    tokenPairContract_to.methods
                      .getReserves()
                      .call()
                      .then(async function (result) {
                        tokenPairContract_to.methods
                          .token0()
                          .call()
                          .then(async function (result2) {
                            if (
                              token1address.toLowerCase() ===
                              result2.toLowerCase()
                            ) {
                              reserve1 = BigNumber(result._reserve0);
                              reserve2 = BigNumber(result._reserve1);
                            } else {
                              reserve1 = BigNumber(result._reserve1);
                              reserve2 = BigNumber(result._reserve0);
                            }
                            // console.log("reserve1 " + reserve1);
                            // console.log("reserve2 " + reserve2);

                            const amountoutResell = amountOut(
                              BigNumber(otherTokenAmount),
                              BigNumber(reserve2),
                              BigNumber(reserve1),
                              BigNumber(0)
                            );
                            if (tries < 900) {
                              console.log(
                                tries +
                                  " ********req vs out " +
                                  requiredEthAmount +
                                  " " +
                                  amountoutResell
                              );

                              if (
                                BigNumber(amountoutResell).isGreaterThan(
                                  BigNumber(requiredEthAmount)
                                )
                              ) {
                                console.log(
                                  "act time: " +
                                    BigNumber(
                                      new Date().getTime()
                                    ).dividedToIntegerBy(BigNumber(1000)) +
                                    " ddl " +
                                    BigNumber(new Date().getTime())
                                      .dividedToIntegerBy(BigNumber(1000))
                                      .plus(BigNumber(300))
                                );

                                Kontrakt1.methods
                                  .back(
                                    requiredEthAmount,
                                    [token2address, token1address],
                                    BigNumber(new Date().getTime())
                                      .dividedToIntegerBy(BigNumber(1000))
                                      .plus(BigNumber(300)),
                                    "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                                    BigNumber(9234567891234567891234567)
                                  )
                                  .send({
                                    from: bsWallet[0].address,
                                    gas: gas.times(BigNumber(2)),
                                    //  gasPrice: gasPrice.minus(BigNumber(1000000000)),
                                    gasPrice: BigNumber(50000000000),
                                    value: 0,
                                  })
                                  .on("transactionHash", function (hash) {
                                    console.log("MAME resell HASH BS " + hash);
                                  })
                                  .once("receipt", function (blocek) {
                                    console.log(
                                      "MAME resell BLOCEK BS " + blocek
                                    );
                                    web3.eth
                                      .getBalance(mainWallet[0].address)
                                      .then((res) => {
                                        ethStatus = res;
                                        intrade = 0;
                                      });
                                  })
                                  .on("error", function (hash) {
                                    console.log("resell nevysiel, skusam zas");
                                    setTimeout(function () {
                                      resell(
                                        otherTokenAmount,
                                        requiredEthAmount,
                                        token2address
                                      );
                                      tries = tries + 1;
                                    }, 2000);
                                  });
                              } else {
                                setTimeout(function () {
                                  resell(
                                    otherTokenAmount,
                                    requiredEthAmount,
                                    token2address
                                  );
                                  tries = tries + 1;
                                }, 2000);
                              }
                            } else {
                              Kontrakt1.methods
                                .back(
                                  amountoutResell,
                                  [token2address, token1address],
                                  BigNumber(new Date().getTime())
                                    .dividedToIntegerBy(BigNumber(1000))
                                    .plus(BigNumber(300)),
                                  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                                  BigNumber(9234567891234567891234567)
                                )
                                .send({
                                  from: bsWallet[0].address,
                                  gas: gas.times(BigNumber(2)),
                                  //  gasPrice: gasPrice.minus(BigNumber(1000000000)),
                                  gasPrice: BigNumber(50000000000),
                                  value: 0,
                                })
                                .on("transactionHash", function (hash) {
                                  console.log("MAME resell HASH BS " + hash);
                                })
                                .once("receipt", function (blocek) {
                                  console.log(
                                    "MAME resell BLOCEK BS " + blocek
                                  );
                                  web3.eth
                                    .getBalance(mainWallet[0].address)
                                    .then((res) => {
                                      ethStatus = res;
                                      intrade = 0;
                                    });
                                })
                                .on("error", function (hash) {
                                  console.log("resell nevysiel, skusam zas");
                                  setTimeout(function () {
                                    resell(
                                      otherTokenAmount,
                                      requiredEthAmount,
                                      token2address
                                    );
                                    tries = tries - 1;
                                  }, 2000);
                                });
                            }
                          });
                      });
                  };

                  resell(otherTokenAmount, requiredEthAmount, token2address);
                } else {
                  console.log("nepresiel ani FR");
                  intrade = 0;
                }
              });
          });
      } else {
        Kontrakt.methods
          .dotrade(
            minAmountOut_final,
            [token1address, token2address],
            BigNumber(actualTime).plus(BigNumber(18)),
            "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
          )
          .send({
            from: mainWallet[0].address,
            gas: gas.times(BigNumber(2)),
            gasPrice: BigNumber(ourGasPrice),
            value: finalAmount,
          })
          .on("transactionHash", function (hash) {
            console.log("MAME HASH " + hash);
          })
          .on("error", function (hash) {
            console.log("nepresiel FR ");
            web3.eth.getBalance(mainWallet[0].address).then((res) => {
              ethStatus = res;
              intrade = 0;
            });
          })
          .once("receipt", function (blocek) {
            console.log("MAME BLOCEK FR " + blocek);
          });

        Kontrakt1.methods
          .back(
            BigNumber(finalAmount)
              .plus(BigNumber(expectedProfit_final))
              .decimalPlaces(0),
            [token2address, token1address],
            BigNumber(new Date().getTime()).dividedToIntegerBy(
              BigNumber(1000).plus(BigNumber(300))
            ),
            "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
            BigNumber(923456789012345678901234567)
          )
          .send({
            from: bsWallet[0].address,
            gas: gas.times(BigNumber(2)),
            //  gasPrice: gasPrice.minus(BigNumber(1000000000)),
            gasPrice: gasPrice.times(BigNumber(1)),
            value: 0,
          })
          .on("transactionHash", function (hash) {
            console.log("MAME HASH BS" + hash);
          })
          .once("receipt", function (blocek) {
            console.log("MAME BLOCEK BS " + blocek);
            web3.eth.getBalance(mainWallet[0].address).then((res) => {
              ethStatus = res;
              intrade = 0;
            });
          })
          .on("error", function (err) {
            console.log("nevydalo");
            console.log(err);
            //loop

            const tokenContract = new web3.eth.Contract(
              ERC20ABI,
              token2address
            );
            const requiredEthAmount = BigNumber(finalAmount)
              .plus(BigNumber(totalGas))
              .plus(BigNumber(10000000000000000));

            tokenContract.methods
              .balanceOf(KONTRAKTADRESA)
              .call()
              .then((otherTokenAmount) => {
                if (BigNumber(otherTokenAmount).isGreaterThan(BigNumber(0))) {
                  const resell = (
                    otherTokenAmount,
                    requiredEthAmount,
                    token2address
                  ) => {
                    var reserve1 = 0;
                    var reserve2 = 0;

                    web3.eth.getBalance(mainWallet[0].address).then((res) => {
                      ethStatus = res;
                    });

                    const tokenPairContract_to = new web3.eth.Contract(
                      UniswapTokenPairABI, // import the contracts's ABI and use it here
                      pairAddress_to
                    );
                    /////////////////
                    // console.log("otherTokenAmount " + otherTokenAmount);
                    // console.log("requiredEthAmount " + requiredEthAmount);
                    // console.log("token2address " + token2address);
                    tokenPairContract_to.methods
                      .getReserves()
                      .call()
                      .then(async function (result) {
                        tokenPairContract_to.methods
                          .token0()
                          .call()
                          .then(async function (result2) {
                            if (
                              token1address.toLowerCase() ===
                              result2.toLowerCase()
                            ) {
                              reserve1 = BigNumber(result._reserve0);
                              reserve2 = BigNumber(result._reserve1);
                            } else {
                              reserve1 = BigNumber(result._reserve1);
                              reserve2 = BigNumber(result._reserve0);
                            }
                            // console.log("reserve1 " + reserve1);
                            // console.log("reserve2 " + reserve2);

                            const amountoutResell = amountOut(
                              BigNumber(otherTokenAmount),
                              BigNumber(reserve2),
                              BigNumber(reserve1),
                              BigNumber(1)
                            );
                            if (tries < 900) {
                              console.log(
                                tries +
                                  " ********req vs out " +
                                  requiredEthAmount +
                                  " " +
                                  amountoutResell
                              );

                              if (
                                BigNumber(amountoutResell).isGreaterThan(
                                  BigNumber(requiredEthAmount)
                                )
                              ) {
                                Kontrakt1.methods
                                  .back(
                                    requiredEthAmount,
                                    [token2address, token1address],
                                    BigNumber(
                                      new Date().getTime()
                                    ).dividedToIntegerBy(
                                      BigNumber(1000).plus(BigNumber(300))
                                    ),
                                    "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                                    BigNumber(9234567891234567891234567)
                                  )
                                  .send({
                                    from: bsWallet[0].address,
                                    gas: gas.times(BigNumber(2)),
                                    //  gasPrice: gasPrice.minus(BigNumber(1000000000)),
                                    gasPrice: BigNumber(50000000000),
                                    value: 0,
                                  })
                                  .on("transactionHash", function (hash) {
                                    console.log("MAME resell HASH BS " + hash);
                                  })
                                  .once("receipt", function (blocek) {
                                    console.log(
                                      "MAME resell BLOCEK BS " + blocek
                                    );
                                    web3.eth
                                      .getBalance(mainWallet[0].address)
                                      .then((res) => {
                                        ethStatus = res;
                                        intrade = 0;
                                      });
                                  })
                                  .on("error", function (hash) {
                                    console.log("resell nevysiel, skusam zas");
                                    setTimeout(function () {
                                      resell(
                                        otherTokenAmount,
                                        requiredEthAmount,
                                        token2address
                                      );
                                      tries = tries + 1;
                                    }, 2000);
                                  });
                              } else {
                                setTimeout(function () {
                                  resell(
                                    otherTokenAmount,
                                    requiredEthAmount,
                                    token2address
                                  );
                                  tries = tries + 1;
                                }, 2000);
                              }
                            } else {
                              Kontrakt1.methods
                                .back(
                                  amountoutResell,
                                  [token2address, token1address],
                                  BigNumber(new Date().getTime())
                                    .dividedToIntegerBy(BigNumber(1000))
                                    .plus(BigNumber(300)),
                                  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                                  BigNumber(9234567891234567891234567)
                                )
                                .send({
                                  from: bsWallet[0].address,
                                  gas: gas.times(BigNumber(2)),
                                  //  gasPrice: gasPrice.minus(BigNumber(1000000000)),
                                  gasPrice: BigNumber(50000000000),
                                  value: 0,
                                })
                                .on("transactionHash", function (hash) {
                                  console.log("MAME resell HASH BS " + hash);
                                })
                                .once("receipt", function (blocek) {
                                  console.log(
                                    "MAME resell BLOCEK BS " + blocek
                                  );
                                  web3.eth
                                    .getBalance(mainWallet[0].address)
                                    .then((res) => {
                                      ethStatus = res;
                                      intrade = 0;
                                    });
                                })
                                .on("error", function (hash) {
                                  console.log("resell nevysiel, skusam zas");
                                  setTimeout(function () {
                                    resell(
                                      otherTokenAmount,
                                      requiredEthAmount,
                                      token2address
                                    );
                                    tries = tries - 1;
                                  }, 2000);
                                });
                            }
                          });
                      });
                  };

                  resell(otherTokenAmount, requiredEthAmount, token2address);
                } else {
                  console.log("nepresiel ani FR");
                  intrade = 0;
                }
              });
          });
      }

      var reqbodyhash = req.body.hash;
      _.set(pendingData, reqbodyhash + ".acceptable", 1);
      console.log("");
      console.log("");

      // async function pricelog() {
      //   if (intrade === 1) {
      //     const time = new Date();

      //     const reserves = await getReserves(
      //       mode,
      //       token1address,
      //       token2address
      //     );

      //     web3.eth.getBlockNumber().then((blockNumber) => {
      //       fs.appendFile(
      //         "priceLog.csv",
      //         time.getHours() +
      //           ":" +
      //           time.getMinutes() +
      //           ":" +
      //           time.getSeconds() +
      //           ":" +
      //           time.getMilliseconds() +
      //           "," +
      //           blockNumber +
      //           "," +
      //           reserves.reserve1_from +
      //           "," +
      //           reserves.reserve2_from +
      //           "," +
      //           reserves.reserve1_to +
      //           "," +
      //           reserves.reserve2_to +
      //           "," +
      //           token2address +
      //           "," +
      //           "\r\n",
      //         function (err) {
      //           if (err) throw err;
      //         }
      //       );
      //     });
      //     setTimeout(pricelog, 250);
      //   }
      // }

      // pricelog();
    }

    //LOG
    //LOG
    //LOG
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
        tokenContract2.methods
          .symbol()
          .call()
          .then(async function (result2) {
            const prices = [];
            var firstReserve = 0;

            const tokenPairContract_to = new web3.eth.Contract(
              UniswapTokenPairABI, // import the contracts's ABI and use it here
              pairAddress_to
            );

            await tokenPairContract_to.methods
              .token0()
              .call()
              .then(async function (result4) {
                if (token1address.toLowerCase() === result4.toLowerCase()) {
                  firstReserve = 0;
                } else {
                  firstReserve = 1;
                }
                var n = 0;
                const getPrices = () => {
                  if (n < 2) {
                    tokenPairContract_to.methods

                      .getReserves()
                      .call()
                      .then(async function (result5) {
                        if (firstReserve === 0) {
                          prices.push(result5._reserve0);
                          prices.push(result5._reserve1);
                        } else {
                          prices.push(result5._reserve1);
                          prices.push(result5._reserve0);
                        }
                        setTimeout(getPrices, 1000);
                        n++;
                      });
                  } else if (n < 3) {
                    tokenPairContract_to.methods

                      .getReserves()
                      .call()
                      .then(async function (result5) {
                        if (firstReserve === 0) {
                          prices.push(result5._reserve0);
                          prices.push(result5._reserve1);
                        } else {
                          prices.push(result5._reserve1);
                          prices.push(result5._reserve0);
                        }
                        setTimeout(getPrices, 1000);
                        n++;
                      });
                  } else {
                    if (req.body.hash in pendingData) {
                      LogAll(
                        req,
                        result,
                        result2,
                        pairAddress_to,
                        pendingData[req.body.hash].reserve1_from_pending,
                        pendingData[req.body.hash].reserve2_from_pending,
                        pendingData[req.body.hash].reserve1_to_pending,
                        pendingData[req.body.hash].reserve2_to_pending,
                        reserve1_from,
                        reserve2_from,
                        reserve1_to,
                        reserve2_to,
                        pendingData[req.body.hash].totalGas,
                        pendingData[req.body.hash].frontRunAmount_max,
                        pendingData[req.body.hash].profitAfterGas_max,
                        finalAmount,
                        minAmountOut_final,
                        expectedProfit_final,
                        expectedProfit_final_0,
                        expectedProfit_final_1,
                        profitAfterGas_final,
                        spotTime,
                        tokenAllowed,
                        acc,
                        prices
                      );
                    }
                    if (req.body.status != "pending") {
                      //POZEOR

                      delete pendingData[req.body.hash];
                    }
                  }
                };
                getPrices();
              });
          });
      });
    //LOG
    //LOG
    //LOG
  }

  res.status(200).end();
});

console.log("letsgo");
console.log("");
// Start express on the defined port
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
