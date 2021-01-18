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

import tradehelperABI from "./contracts/swapcontract3/trade_helper.abi.js";

import SushiFactoryABI from "./sushiFactoryAbi.js";
import SushiRouterABI from "./sushiRouterABI.js";

import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";
import request from "request";
import { intrade, setIntrade } from "./src/intrade.js";
import { ethStatus, setEthStatus } from "./src/ethStatus.js";
import { maxGassTracked, setMaxGassTracked } from "./src/maxGassTracked.js";
import { tokenTracked, setTokenTracked } from "./src/tokenTracked.js";
import { poolTracked, setPoolTracked } from "./src/poolTracked.js";
import { inFs, setInFs } from "./src/inFs.js";
import {
  maxGassAffordable,
  setMaxGassAffordable,
} from "./src/maxGassAffordable.js";
import { fsGassUsed } from "./src/fsGassUsed.js";
import { fsEthUsed, setFsEthUsed } from "./src/fsEthUsed.js";
import {
  getReserves,
  expectedProfit,
  switchValue,
  switchProfit,
  max_frontRunAmount,
  amountOut,
} from "./supportFns.js";
import { multiRetry } from "./multiRetry.js";
import LogAll from "./logAll.js";

const app = express();
const PORT = 3000;
app.use(bodyParser.json());

import { createRequire } from "module";

const require = createRequire(import.meta.url);

const { exec } = require("child_process");
exec("lt --port 3000 --subdomain mempooltunel2", (error, stdout, stderr) => {});

const wethAddress = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";
const daiAddress = "0x6b175474e89094c44da98b954eedeac495271d0f";
const usdtAddress = "0xdac17f958d2ee523a2206206994597c13d831ec7";
const usdcAddress = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";
const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

var weblocal = new Web3(
  new Web3.providers.HttpProvider("http://localhost:8545")
);
const webSocketProvider = new Web3.providers.WebsocketProvider(
  "ws://localhost:8545"
);
const web3Ws = new Web3(webSocketProvider);

var web3 = new Web3(
  "https://mainnet.infura.io/v3/84d06ccef46c42d9be3806b3c5eeed70"
);

var web31 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);
var web3Test = new Web3(
  "https://ropsten.infura.io/v3/4f953b391a9d45f3b47321b892c1aea6"
);

const uniRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
const sushiRouter = "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F";

const wethContract = new web3.eth.Contract(ERC20ABI, wethAddress);
const wethContracttest = new weblocal.eth.Contract(ERC20ABI, wethAddress);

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

const KONTRAKTADRESA = "0x8F7cd86e399194972783f5b022FF25AAA4899780";

const Kontrakt = new web3.eth.Contract(tradehelperABI, KONTRAKTADRESA);
const Kontrakt1 = new web31.eth.Contract(tradehelperABI, KONTRAKTADRESA);

// PENDING PHASE FILLED IN VARIABLES
const pendingData = {};
const pendingTXs = {};

var fsTracked;

const slipFR_expected = 2;
const slipFR_allowed = 2;
const slipBS_expected = 0.5;
const slipBS_allowed = 1;
var gasStationStandardPrice = BigNumber(35000000000);
var gasStationFastPrice = BigNumber(52000000000);
var gasStationTraderPrice = BigNumber(60000000000);
var maxGasPrice = BigNumber(301000000000);
const frontRunAmountMaxMultiplier = 0.9;
const frontRunAmountMinMultiplier = 0.4;

setIntrade(0);
var counter = 0;

wethContract.methods
  .balanceOf(KONTRAKTADRESA)
  .call()
  .then((wethOnContract) => {
    setEthStatus(BigNumber(wethOnContract));
  });

weblocal.eth.extend({
  property: "txpool",
  methods: [
    {
      name: "content",
      call: "txpool_content",
    },
    {
      name: "inspect",
      call: "txpool_inspect",
    },
    {
      name: "status",
      call: "txpool_status",
    },
  ],
});

//weblocal.eth.txpool.inspect().then(console.log).catch(console.error);

// web3Ws.eth.getPendingTransactions().then((pendings) => {
//   console.log(
//     "vidim tolko pending transactions na mainnete od mojej local nethermind nody: " +
//       pendings.length
//   );
// });

var counter2 = 0;

web3Ws.eth
  .subscribe("pendingTransactions", function (error, result) {
    if (error) console.log("error z nody 1" + error);
  })
  .on("data", function (transaction) {
    try {
      if (counter2 % 1000 === 0) console.log(counter2);
      counter2++;
      if (inFs === 1) {
        web3Ws.eth.getTransaction(transaction).then(function (tx) {
          if (tx != null) {
            // console.log("sme inFS " + tx.hash);
            // console.log(tx);
            if (
              tx.input != null &&
              (tx.input
                .toString()
                .toLowerCase()
                .includes(tokenTracked.toLowerCase().substring(2)) ||
                tx.input
                  .toString()
                  .toLowerCase()
                  .includes(poolTracked.toLowerCase().substring(2)))
            ) {
              web3.eth.getTransactionCount(tx.from).then(function (nonce) {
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
                    BigNumber(fsGassUsed) +
                    " " +
                    BigNumber(maxGassAffordable)
                      .div(BigNumber(fsGassUsed))
                      .div(BigNumber(1000000000)) +
                    " " +
                    BigNumber(maxGassTracked).div(BigNumber(1000000000))
                );

                if (nonce - tx.nonce < 1) {
                  if (
                    BigNumber(tx.gasPrice).isGreaterThan(
                      BigNumber(maxGassTracked)
                    ) &&
                    BigNumber(tx.gasPrice).isLessThan(
                      BigNumber(maxGassAffordable).div(BigNumber(fsGassUsed))
                    )
                  ) {
                    var diffInGass = 0;
                    if (
                      BigNumber(tx.gasPrice).isGreaterThan(
                        BigNumber(maxGassTracked).times(BigNumber(1.1))
                      )
                    ) {
                      diffInGass = BigNumber(tx.gasPrice)
                        .plus(BigNumber(3))
                        .minus(BigNumber(maxGassTracked));
                      setMaxGassTracked(
                        BigNumber(tx.gasPrice).plus(BigNumber(3))
                      );
                    } else {
                      diffInGass = BigNumber(maxGassTracked)
                        .times(BigNumber(1.101))
                        .decimalPlaces(0)
                        .minus(BigNumber(maxGassTracked));
                      setMaxGassTracked(
                        BigNumber(maxGassTracked)
                          .times(BigNumber(1.101))
                          .decimalPlaces(0)
                      );
                    }
                    setFsEthUsed(
                      BigNumber(fsEthUsed).plus(
                        BigNumber(diffInGass).times(BigNumber(fsGassUsed))
                      )
                    );
                    //FS MULTIRETRY
                    console.log(
                      "DO new trade with higher gas of " + maxGassTracked
                    );
                    // multiRetry(
                    //   fsTracked.tradeInFrom,
                    //   fsTracked.situation,
                    //   fsTracked.mode,
                    //   fsTracked.amount,
                    //   fsTracked.Kontrakt,
                    //   fsTracked.Kontrakt1,
                    //   fsTracked.FSwallet,
                    //   fsTracked.BSwallet,
                    //   fsTracked.token1address,
                    //   fsTracked.token2address,
                    //   fsTracked.requiredEthAmount,
                    //   maxGassTracked,
                    //   fsTracked.BSgasPrice,
                    //   fsTracked.ethUsed,
                    //   fsTracked.maxTries
                    // );
                  }
                }
              });
            }
          }
        });
      }
    } catch (error) {
      console.log("error z nody 2" + error);
    }
  });

////////////////////////////////////////////////////////// GETTING TX
app.post("/hook", async (req, res) => {
  try {
    counter++;
    var mode = "";

    const spotDate = new Date();
    const spotTime =
      spotDate.getHours() +
      ":" +
      spotDate.getMinutes() +
      ":" +
      spotDate.getSeconds() +
      ":" +
      spotDate.getMilliseconds();

    var tradeFrom = "";
    if (req.body.to === uniRouter) {
      tradeFrom = "uni";
      mode = 1;
    } else if (req.body.to === sushiRouter) {
      tradeFrom = "sushi";
      mode = 2;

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
      console.log("bughunt- decoding some tx data");
      const token1address = req.body.contractCall.params.path[0];
      const token2address = req.body.contractCall.params.path[1];

      const tokenAllowed = allowedTokens.includes(token2address.toLowerCase())
        ? "YES"
        : "NO";

      console.log("getReserves pre");
      const reserves = await getReserves(mode, token1address, token2address);
      console.log("getReserves post");

      const pairAddress_from = reserves.pairAddress_from;
      const pairAddress_to = reserves.pairAddress_to;
      const reserve1_from = BigNumber(reserves.reserve1_from);
      const reserve2_from = BigNumber(reserves.reserve2_from);
      const reserve1_to = BigNumber(reserves.reserve1_to);
      const reserve2_to = BigNumber(reserves.reserve2_to);
      console.log("getReserves post post");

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

      var ourGasPrice = gasPrice.times(BigNumber(5));

      if (BigNumber(maxGassTracked).isGreaterThan(maxGasPrice)) {
        ourGasPrice = maxGasPrice;
      }
      // if (BigNumber(ourGasPrice).isGreaterThan(BigNumber(251000000000))) {
      //   ourGasPrice = BigNumber(251000000000);
      // }
      const gasFr = BigNumber(ourGasPrice).times(gas);
      const gasBs = BigNumber(gasPrice).times(gas);

      const totalGas = gasFr.plus(gasBs);

      const frontRunAmount_min = BigNumber(totalGas)
        .div(BigNumber(expectedProfit_max))
        .times(BigNumber(frontRunAmount_max));

      var finalAmount = ethStatus
        .minus(BigNumber(totalGas))
        .minus(BigNumber(100000000000000000));
      if (
        ethStatus
          .minus(BigNumber(totalGas))
          .minus(BigNumber(100000000000000000))
          .isGreaterThan(frontRunAmount_max.times(BigNumber(0.9)))
      ) {
        finalAmount = frontRunAmount_max.times(BigNumber(0.9)).decimalPlaces(0);
      }

      const profitAfterGas_max = expectedProfit_max.minus(totalGas);

      const minAmountOut_final = amountOut(
        finalAmount,
        reserve1_to,
        reserve2_to,
        slipFR_allowed
      );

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

      var minAcceptableProfit = BigNumber(4000000000000000000);
      var maxAffordableGas = BigNumber(expectedProfit_final)
        .minus(minAcceptableProfit)
        .minus(gasBs)
        .div(BigNumber(1000000000));

      var profitAfterGas_final = BigNumber(expectedProfit_final).minus(
        totalGas
      );
      if (finalAmount === 0) {
        expectedProfit_final = 0;
        profitAfterGas_final = 0;
      }

      const deadLine = BigNumber(req.body.contractCall.params.deadline).minus(
        BigNumber(5)
      );

      const actualTime = BigNumber(new Date().getTime()).dividedToIntegerBy(
        BigNumber(1000)
      );

      const notExpired = actualTime.isLessThan(deadLine);
      console.log("bughunt- decoding some tx data finished");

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
      // finalAmount = frontRunAmount_max;
      // expectedProfit_final = expectedProfit_max;
      // profitAfterGas_final = profitAfterGas_max;

      if (
        intrade === 0 &&
        req.body.status === "pending" &&
        BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0)) &&
        allowedTokens.includes(token2address.toLowerCase())
      ) {
        // console.log(
        //   "--------------------------------------------------------------------------------------"
        // );

        console.log(
          counter +
            " " +
            spotTime +
            " E: " +
            req.body.hash +
            " " +
            BigNumber(req.body.value)
              .div(BigNumber(1000000000000000000))
              .decimalPlaces(4)
              .toFixed(4) +
            "           " +
            BigNumber(frontRunAmount_max)
              .div(BigNumber(1000000000000000000))
              .decimalPlaces(4)
              .toFixed(4) +
            " " +
            BigNumber(expectedProfit_max)
              .div(BigNumber(1000000000000000000))
              .decimalPlaces(4)
              .toFixed(4) +
            " " +
            BigNumber(profitAfterGas_max)
              .div(BigNumber(1000000000000000000))
              .decimalPlaces(4)
              .toFixed(4) +
            "     " +
            BigNumber(finalAmount)
              .div(BigNumber(1000000000000000000))
              .decimalPlaces(4)
              .toFixed(4) +
            " " +
            BigNumber(expectedProfit_final)
              .div(BigNumber(1000000000000000000))
              .decimalPlaces(4)
              .toFixed(4) +
            " " +
            BigNumber(profitAfterGas_final)
              .div(BigNumber(1000000000000000000))
              .decimalPlaces(4)
              .toFixed(4) +
            "    " +
            BigNumber(totalGas)
              .div(BigNumber(1000000000000000000))
              .decimalPlaces(4)
              .toFixed(4) +
            "      " +
            allowedTokens.includes(token2address.toLowerCase())
        );

        // console.log("");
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
        BigNumber(profitAfterGas_final).isGreaterThan(BigNumber(totalGas));
      if (
        intrade === 0 &&
        req.body.status === "pending" &&
        notExpired &&
        allowedTokens.includes(token2address.toLowerCase()) &&
        fr_ok
      ) {
        //setIntrade(1);
        setPoolTracked(pairAddress_to);
        setInFs(1);
        setFsEthUsed(
          BigNumber(finalAmount).plus(
            BigNumber(maxGassTracked).times(BigNumber(fsGassUsed))
          )
        );
        setMaxGassTracked(ourGasPrice);
        setTokenTracked(token2address.toString());
        setMaxGassAffordable(
          BigNumber(expectedProfit_final.minus(BigNumber(0))).div(BigNumber(1))
        );
        acc = 1;

        exec("start redalert.mp3", (error, stdout, stderr) => {});

        console.log("MAME TRADE " + req.body.hash);
        console.log(
          "eth na penazenke " +
            BigNumber(ethStatus).div(BigNumber(1000000000000000000))
        );
        console.log("R1 " + BigNumber(reserve1_to));
        console.log("R2 " + BigNumber(reserve2_to));
        console.log("");
        console.log("gasStationStandardPrice " + gasStationStandardPrice);
        console.log("gasStationFastPrice " + gasStationFastPrice);
        console.log("gasStationTraderPrice " + gasStationTraderPrice);
        console.log("maxGasPrice " + maxGasPrice);
        console.log("");
        console.log("gas " + BigNumber(gas));
        console.log(
          "gasPrice " + BigNumber(gasPrice).div(BigNumber(1000000000))
        );
        console.log(
          "ourGasPrice " + BigNumber(maxGassTracked).div(BigNumber(1000000000))
        );
        console.log("maxGassTracked " + maxGassTracked);
        console.log(
          "totalGass " + BigNumber(totalGas).div(BigNumber(1000000000000000000))
        );

        console.log(
          "menime tolko eth: " + finalAmount.div(BigNumber(1000000000000000000))
        );
        console.log("za token " + tokenTracked);
        console.log("pairAddress_to " + pairAddress_to);
        console.log("token2address " + token2address);
        console.log("");

        console.log(
          "maxGassAffordable " +
            BigNumber(maxGassAffordable).div(BigNumber(150000000000000)) +
            " gwei"
        );
        console.log("");
        console.log(
          "frontRunAmount_max " +
            BigNumber(frontRunAmount_max).div(BigNumber(1000000000000000000))
        );
        console.log(
          "expectedProfit_max " +
            BigNumber(expectedProfit_max).div(BigNumber(1000000000000000000))
        );
        console.log(
          "profitAfterGas_max " +
            BigNumber(profitAfterGas_max).div(BigNumber(1000000000000000000))
        );
        console.log("");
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

        //BACKSWAP
        // amountoutmin = amountfinal

        //TRADY*****************************
        //TRADY*****************************
        //TRADY*****************************
        if (
          BigNumber(gasPrice).isLessThan(BigNumber(gasStationStandardPrice))
        ) {
          console.log("maly gass tradu");
          console.log("maly gass tradu");
          console.log("maly gass tradu");
          setIntrade(0);
          setInFs(0);
          setTokenTracked("x0123456789xxxGlebJeSuperKralovicNajstatocnejsi");
          setPoolTracked("x0123456789xxxGlebJeSuperKralovicNajstatocnejsi");
        } else if (
          BigNumber(gasPrice).isLessThan(BigNumber(gasStationFastPrice))
        ) {
          console.log("medzi situacia");

          console.log("************************");

          console.log("************************");

          // multiRetry(
          //   tradeFrom,
          //   2,
          //   1,
          //   finalAmount,
          //   Kontrakt,
          //   Kontrakt1,
          //   mainWallet,
          //   bsWallet,
          //   token1address,
          //   token2address,
          //   minAmountOut_final,
          //   ourGasPrice,
          //   gasStationTraderPrice,
          //   BigNumber(expectedProfit_final).plus(finalAmount),
          //   0
          // );
          fsTracked = {
            tradeInFrom: tradeFrom,
            situation: 2,
            mode: 1,
            amount: finalAmount,
            Kontrakt: Kontrakt,
            Kontrakt1: Kontrakt1,
            FSwallet: mainWallet,
            BSwallet: bsWallet,
            token1address: token1address,
            token2address: token2address,
            requiredEthAmount: minAmountOut_final,
            FSgasPrice: ourGasPrice,
            BSgasPrice: gasStationTraderPrice,
            ethUsed: BigNumber(expectedProfit_final).plus(finalAmount),
            maxTries: 0,
          };
        } else {
          console.log("1block situacia");

          // multiRetry(
          //   tradeFrom,
          //   1,
          //   1,
          //   finalAmount,
          //   Kontrakt,
          //   Kontrakt1,
          //   mainWallet,
          //   bsWallet,
          //   token1address,
          //   token2address,
          //   minAmountOut_final,
          //   ourGasPrice,
          //   gasStationTraderPrice,
          //   finalAmount.plus(totalGas),
          //   0
          // );
          fsTracked = {
            tradeInFrom: tradeFrom,
            situation: 1,
            mode: 1,
            amount: finalAmount,
            Kontrakt: Kontrakt,
            Kontrakt1: Kontrakt1,
            FSwallet: mainWallet,
            BSwallet: bsWallet,
            token1address: token1address,
            token2address: token2address,
            requiredEthAmount: minAmountOut_final,
            FSgasPrice: ourGasPrice,
            BSgasPrice: gasStationTraderPrice,
            ethUsed: finalAmount.plus(totalGas),
            maxTries: 0,
          };
          // multiRetry(
          //   tradeFrom,
          //   1,
          //   2,
          //   finalAmount,
          //   Kontrakt,
          //   Kontrakt1,
          //   mainWallet,
          //   bsWallet,
          //   token1address,
          //   token2address,
          //   BigNumber(expectedProfit_final)
          //     .times(BigNumber(0.95))
          //     .plus(finalAmount)
          //     .decimalPlaces(0),
          //   ourGasPrice,
          //   gasPrice,
          //   BigNumber(totalGas).plus(finalAmount),
          //   0
          // );
        }
        //TRADY*****************************
        //TRADY*****************************
        //TRADY*****************************

        var reqbodyhash = req.body.hash;
        _.set(pendingData, reqbodyhash + ".acceptable", 1);
        console.log("");
        console.log("");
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

      console.log("bug hunt 0");
      tokenContract1.methods
        .symbol()
        .call()
        .then(function (result) {
          console.log("bug hunt 1");
          tokenContract2.methods
            .symbol()
            .call()
            .then(async function (result2) {
              console.log("bug hunt 2");
              const prices = [];
              var firstReserve = 0;

              const tokenPairContract_to = new web3.eth.Contract(
                UniswapTokenPairABI, // import the contracts's ABI and use it here
                pairAddress_to
              );

              console.log("bug hunt 3");
              await tokenPairContract_to.methods
                .token0()
                .call()
                .then(async function (result4) {
                  console.log("bug hunt 4");
                  if (token1address.toLowerCase() === result4.toLowerCase()) {
                    firstReserve = 0;
                  } else {
                    firstReserve = 1;
                  }
                  var n = 0;
                  const getPrices = () => {
                    if (n < 2) {
                      console.log("bug hunt 5");
                      tokenPairContract_to.methods

                        .getReserves()
                        .call()
                        .then(async function (result5) {
                          console.log("bug hunt 6");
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
                      console.log("bug hunt 7");
                      tokenPairContract_to.methods

                        .getReserves()
                        .call()
                        .then(async function (result5) {
                          console.log("bug hunt 8");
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
  } catch (error) {
    console.log(error);
    res.status(200).end();
  }
});

console.log("letsgo");
console.log("");
// Start express on the defined port
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

const getPrices = async () => {
  request(
    "https://ethgasstation.info/api/ethgasAPI.json?api-key=84b98250bfde474aa13a4b54faf73d21352c33d8885980b66b29f16f1f0f",
    (err, res, body) => {
      if (err) {
        return console.log(err);
      }
      let bodyJson = JSON.parse(body);
      const fastest = bodyJson.fastest / 10;
      const fast = bodyJson.fast / 10;
      const lowest = (bodyJson.safeLow + bodyJson.average) / 20;
      const max = fast * 10;
      // console.log("============= New gas has arrived! =============");
      // console.log("Man grade " + fastest + " Gwei");
      // console.log("Regular grade " + fast + " Gwei");
      // console.log("Pussy grade " + lowest + " Gwei");
      // console.log("Max for frontrun " + max + " Gwei");
      gasStationStandardPrice = BigNumber(lowest).times(BigNumber(1000000000));
      gasStationFastPrice = BigNumber(fast).times(BigNumber(1000000000));
      gasStationTraderPrice = BigNumber(fastest).times(BigNumber(1000000000));
      maxGasPrice = BigNumber(max).times(BigNumber(1000000000));
      //console.log("========== Continue trading for bagger =========");
    }
  );
  setTimeout(() => {
    getPrices();
  }, 60000);
};

getPrices();
