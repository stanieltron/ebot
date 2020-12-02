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

import svinaABI from "./contracts/arbcontract/arbcontract.abi.js";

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

const KONTRAKTADRESA = "0x6986Fdb7ae8E854bFd346aA9F9713BBef86eB0eD";

const svinaKontrakt = new web3.eth.Contract(svinaABI, KONTRAKTADRESA);
const svinaKontrakt1 = new web31.eth.Contract(svinaABI, KONTRAKTADRESA);

// PENDING PHASE FILLED IN VARIABLES
const pendingData = {};
const pendingTXs = {};

const slipFR_expected = 0.25;
const slipFR_allowed = 0.25;
const slipBS_expected = 0.5;
const slipBS_allowed = 0.5;

const frontRunAmountMaxMultiplier = 0.9;
const frontRunAmountMinMultiplier = 0.4;

var intrade = 0;
var counter = 0;

var ethStatus = 0;
web3.eth.getBalance(mainWallet[0].address).then((res) => {
  ethStatus = res;
});

////////////////////////
// var list2 = [
//   "0xc868c7bb9f91f1bb5b13413535c1f741ed1d5be432b59c1ec94c33352b640656",
//   "0x48b934d9eff58d1dea40e9fa3197084e0000683ef677f195080abad15b220115",
//   "0x05b6f25b7bad9f3fa794784c33b10a840edc7f98d41d075bbdbab4f3246a3b4b",
//   "0xca0afbb432b2ecf68dfe75fc193bb1ace9ec66a0bfdf2cb17e35927410c42413",
//   "0xa4cee1e276c85203b68573ed90ddc3ff209235dd715c94dbdd6073bd6d2fb59e",
//   "0xc976c1be63b5fa7a0a18ebea3777b3bea7e381e062415ed089c5109a6ac9f8f6",
//   "0xa72b673a847196240e4c0875bf1befedbcbedbd379cd2cd11e06daadd5398774",
//   "0x3710e749c87269e1ca9236c334c14bcfc17e2c4a1893935652f650445397908b",
//   "0x2043e20470425f6880751b8487c1cf4010dac56b31a9afbe170a7880aa92e177",
//   "0x814ad0b1e15af1f266c4d1458d7b7833dd26caab82f88d70f9c12389ec2558b8",
//   "0x660910f7ae6a39cf312bc5f3574f3fb0f813777b1d64a98cd8f208583d0cb783",
//   "0x4fe0c8df35b1960e8bff334e6098d775c99322c13b927e43315f1170cf154a8d",
//   "0xbb5760cca9b0e427e74dbc32191efb8d5d5449e68980e02d1b1e9cb5633d53a6",
//   "0x71d27db133905bb2459c1ec70cbe9897594667679fc1fa18b30870673d507b38",
//   "0x9cbb92c8b16ccd49958f1ca87cb6cb6eb584de5176316fcc59addb295edc8351",
//   "0xd3352c36470f57c2531163811e77a6900c8123b4f9fb7e55a289d9ea76f8233e",
// ];

// var list = [
//   "0x480b4c1631b1f3268797d435c173d1c4d02614c2e8668099a4b57a2af0b9e684",
//   "0x2f729dd32ef3c657492735da2bd833cda2da8e6d22965ceecffa00b068e9b302",
//   "0x6a384251e77b626382de38d6ba6840e6727c7fe661c88d638dcc589920f89c81",
//   "0x7b4a5b39860a613c5aae81322e83bf50f088917c5a7d8beb56610acd899a4526",
//   "0xe7d15fa86a209a010e6e3751929c010efc607054799b3c1f9c9e3af2c96318cd",
//   "0x8397445c445bf2ba391301265d2c38fd999eb2fe768b5331b5a8b749b214bcc5",
//   "0xffea9d7553d0e4ab4844277442f5caca7858a34e04afd25ef4e11e9b79412a22",
//   "0x03bdc45c4218b3810538b3d310606132ff35ef9155a6dce1ef749331c66d4bdb",
//   "0x785b56a2c448b58bb8c783b8099439278cb26db58a0292ad564d7510ba21425f",
//   "0x064a6487caa79d638fc39ba5e367553e88a88897c4fb3cbdf7dcc10551de812e",
//   "0x5ed564e707f17515bfca3a7bd288dc0bb17b60224bfa8cb23d6f16806ce7f394",
//   "0xff1f849e1ad0f262a9bafe489bda2be368fae33ca624ac99cc7443193692dd61",
//   "0xc1e5c273ff68b05df94025036b8056ef1786bc6f77db8ec6857bd212f08ceab9",
//   "0xc5c294c0dafdadbc8c4d44fe6a7006a8b6fc8b09a033bc810fd49c3dedef29ac",
//   "0x696c986b789311884f22d6c3adc6f4442c8c3cf1405ec35999bfb03380ca09d5",
// ];
// for (let i = 0; i < list.length; i++) {
//   web3.eth.getTransaction(list[i]).then((res) => {
//     console.log(i + "," + res.transactionIndex + "," + res.gasPrice);
//   });
// }

//test();
///////////////////////
// svinaKontrakt.methods
//   .svina(
//     BigNumber(1000000000000000000),
//     "0xD8E3FB3b08eBA982F2754988d70D57eDc0055ae6",
//     true
//   )
//   .send({
//     from: bsWallet[0].address,
//     gas: BigNumber(550000),
//     gasPrice: BigNumber(50000000000),
//     value: 0,
//   })
//   .on("transactionHash", function (hash) {
//     console.log("MAME HASH BS" + hash);
//   })
//   .once("receipt", function (blocek) {
//     console.log("MAME BLOCEK BS " + blocek);
//     web3.eth.getBalance(mainWallet[0].address).then((res) => {
//       // web3.eth.getTransaction(req.body.hash).then((restx) => {
//       //   web3.eth.getTransaction(ourTxHAsh).then((restxOur) => {
//       //     fs.appendFile(
//       //       "loveLog.csv",
//       //       ethStatus +
//       //         "," +
//       //         res +
//       //         "," +
//       //         req.body.hash +
//       //         "," +
//       //         ourTxHAsh +
//       //         "," +
//       //         restx.blockNumber +
//       //         "," +
//       //         restxOur.blockNumber +
//       //         "," +
//       //         restx.gasPrice +
//       //         "," +
//       //         restxOur.gasPrice +
//       //         "," +
//       //         restx.transactionIndex +
//       //         "," +
//       //         restxOur.transactionIndex +
//       //         "," +
//       //         "\r\n",
//       //       function (err) {
//       //         if (err) throw err;
//       //       }
//       //     );
//       //   });
//       // });
//     });
//   });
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

  if (req.body.to === uniRouter) {
    mode = 1;
    console.log("mode " + mode);
  } else if (req.body.to === sushiRouter) {
    mode = 2;
    console.log("mode " + mode);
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

    //console.log(req.body.contractCall);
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

    const frontRunAmount_min = BigNumber(totalGas)
      .div(BigNumber(expectedProfit_max))
      .times(BigNumber(frontRunAmount_max));

    var finalAmount = 0;

    if (ethStatus - BigNumber(100000000000000000) > frontRunAmount_min) {
      finalAmount = ethStatus - BigNumber(100000000000000000);
      if (ethStatus - BigNumber(100000000000000000) > frontRunAmount_max) {
        finalAmount = frontRunAmount_max.decimalPlaces(0);
      }
    }

    const gas = BigNumber(req.body.gas);
    const gasPrice = BigNumber(req.body.gasPrice);
    const totalGas = BigNumber(gas).times(gasPrice).times(BigNumber(4));

    profitAfterGas_max = expectedProfit_max.minus(totalGas);

    var expectedProfit_final = expectedProfit(
      finalAmount,
      BigNumber(req.body.value),
      reserve1_to,
      reserve2_to,
      1,
      1
    );

    if (finalAmount === 0) {
      expectedProfit_final = 0;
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

      console.log("eth na penazenke " + ethStatus);
      console.log("frontRunAmount_max " + frontRunAmount_max);
      console.log("profitAfterGas_max " + profitAfterGas_max);
      console.log("switchAmount " + switchAmount);
      console.log("profit " + profit);
      console.log("switchAmount_fr " + switchAmount_fr);
      console.log("profit_fr " + profit_fr);

      console.log("");
    } else if (intrade === 1) {
      console.log("SME V TRADE DOPIICII");
    }

    // SPOT VIABLE PENDING TRANSACTION
    // SPOT VIABLE PENDING TRANSACTION
    // SPOT VIABLE PENDING TRANSACTION

    const fr_ok =
      BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0)) &&
      BigNumber(profitAfterGas_max).isGreaterThan(BigNumber(0)) &&
      BigNumber(expectedProfit_final).isGreaterThan(
        BigNumber(100000000000000000)
      );
    if (
      req.body.status === "pending" &&
      notExpired &&
      allowedTokens.includes(token2address.toLowerCase()) &&
      fr_ok
    ) {
      intrade = 1;
      var ourTxHAsh = "";
      const startTime = new Date();
      exec("start redalert.mp3", (error, stdout, stderr) => {});
      var finalMode = false;
      if (mode === 2) finalMode = true;
      console.log("MAME TRADE " + req.body.hash);

      exec("start redalert.mp3", (error, stdout, stderr) => {});

      Kontrakt.methods
        .dotrade(amountfinal, token2address, finalMode)
        .send({
          from: mainWallet[0].address,
          gas: gas.times(BigNumber(1.2)),
          gasPrice: gasPrice.times(BigNumber(2)),
          value: 0,
        })
        .on("transactionHash", function (hash) {
          console.log("MAME HASH " + hash);
          ourTxHAsh = hash;
        })
        .once("receipt", function (blocek) {
          console.log("MAME BLOCEK " + blocek);
        });

      //BACKSWAP
      // amountoutmin = amountfinal
      svinaKontrakt1.methods
        .back(amountfinal, token2address, finalMode)
        .send({
          from: bsWallet[0].address,
          gas: gas.times(BigNumber(1.2)),
          //  gasPrice: gasPrice.minus(BigNumber(1000000000)),
          gasPrice: gasPrice.times(BigNumber(1)),
          value: 0,
        })
        .on("transactionHash", function (hash) {
          console.log("MAME HASH BS" + hash);
          ourTxHAsh = hash;
        })
        .once("receipt", function (blocek) {
          console.log("MAME BLOCEK BS " + blocek);
          intrade = 0;
        })
        .on("error", function (hash) {
          console.log("nevydalo");
          //loop
          const tokenContract = new web3.eth.Contract(ERC20ABI, token2address);

          tokenContract.methods
            .balanceOf(KONTRAKTADRESA)
            .call()
            .then((backSwapTokenAmount) => {




              const resell = (
                otherTokenAmount,
                requiredEthAmount,
                token2address
              ) => {
                var reserve1 = 0;
                var reserve2 = 0;
                if (intrade === 1) {
                  const tokenPairContract_to = new web3.eth.Contract(
                    UniswapTokenPairABI, // import the contracts's ABI and use it here
                    token2address
                  );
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

                          const amountoutResell = amountOut(
                            otherTokenAmount,
                            reserve2,
                            reserve1,
                            1
                          );
                          console.log(
                            requiredEthAmount + " " + amountoutResell
                          );

                          if (
                            BigNumber(amountoutResell).isGreaterThan(
                              BigNumber(requiredEthAmount)
                            )
                          ) {
                            //DO SWAP
                          } else {
                            setTimeout(resell, 2000);
                          }
                        });
                    });
                }
              };



            });
        });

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
                  if (n < 30) {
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
                        setTimeout(getPrices, 2000);
                        n++;
                      });
                  } else if (n < 50) {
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
                        setTimeout(getPrices, 12000);
                        n++;
                      });
                  } else {
                    if (req.body.hash in pendingData) {
                      LogAll(
                        req,
                        result,
                        result2,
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
                        expectedProfit_final,
                        spotTime,
                        tokenAllowed,

                        pendingData[req.body.hash].acceptable,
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
