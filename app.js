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
import UniswapRouterABI from "./uniswapRouterABI.js";
import UniswapTokenABI from "./uniswapTokenABI.js";

import TradeHelperABI from "./swapcontract/trade_helper.abi.js";

import SushiFactoryABI from "./sushiFactoryAbi.js";
import SushiRouterABI from "./sushiRouterABI.js";

import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";

import {
  getReserves,
  expectedProfit,
  switchValue,
  switchProfit,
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

var web3Test = new Web3(
  "https://ropsten.infura.io/v3/4f953b391a9d45f3b47321b892c1aea6"
);

const uniRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
const sushiRouter = "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F";

/////////////////////
// wallet file password
let password = "bohatier";
let password2 = "zemepan";
// wallet reading from file
let rawdata = fs.readFileSync("wallet.json");
let keystoreArray = JSON.parse(rawdata);
//console.log(keystoreArray);
let mainWallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password);
rawdata = fs.readFileSync("walletbs.json");
keystoreArray = JSON.parse(rawdata);
let bsWallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password2);
/////////////////////

var approvedList = {};
lineReader.eachLine("approvals.txt", function (line) {
  approvedList[line] = "1";
});
let allowedTokens = JSON.parse(fs.readFileSync("tokens.json"));

const KONTRAKTADRESA = "0x9346989Fe321c0bbD1e17E0176ac51e9CFcea700";

const tradeHelperContract = new web3.eth.Contract(
  TradeHelperABI,
  KONTRAKTADRESA
);

// test(1);
// console.log("");
// switchValues(10, 1000, 10000, 1000, 10000, 0.3);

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

async function test() {
  const reserves = await getReserves(
    1,
    "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
    "0x6B175474E89094C44Da98b954EedeAC495271d0F"
  );

  const reserve1_from = BigNumber(reserves.reserve1_from);
  const reserve2_from = BigNumber(reserves.reserve2_from);
  const reserve1_to = BigNumber(reserves.reserve1_to);
  const reserve2_to = BigNumber(reserves.reserve2_to);
  console.log("*****************************");
  console.log("reserve1_from " + reserve1_from);
  console.log("reserve2_from " + reserve2_from);
  console.log("reserve1_to " + reserve1_to);
  console.log("reserve2_to " + reserve2_to);

  const totalGas = BigNumber(100000000000);

  const switchAmount = switchValue(
    BigNumber(10000000000000000000000),
    reserve1_from,
    reserve2_from,
    reserve1_to,
    reserve2_to,
    totalGas
  );

  const profit = switchProfit(
    BigNumber(10000000000000000000000),
    switchAmount,
    reserve1_from,
    reserve2_from,
    reserve1_to,
    reserve2_to
  );

  console.log("switchAmount " + switchAmount);
  console.log("profit " + profit);
  console.log("*****************************");
}

////////////////////////
test();
///////////////////////

////////////////////////////////////////////////////////// GETTING TX
app.post("/hook", async (req, res) => {
  counter++;
  const mode = "";
  const spotDate = new Date();

  const token1address = req.body.contractCall.params.path[0];
  const token2address = req.body.contractCall.params.path[1];

  if (req.body.contractAddress === uniRouter) {
    mode = 1;
  } else if (req.body.contractAddress === sushiRouter) {
    mode = 2;
  }

  const spotTime =
    spotDate.getHours() +
    ":" +
    spotDate.getMinutes() +
    ":" +
    spotDate.getSeconds() +
    ":" +
    spotDate.getMilliseconds();
  const tokenAllowed = allowedTokens.includes(token2address.toLowerCase())
    ? "YES"
    : "NO";

  const reserves = await getReserves(mode, token1address, token2address);

  const reserve1_from = BigNumber(reserves.reserve1_from);
  const reserve2_from = BigNumber(reserves.reserve2_from);
  const reserve1_to = BigNumber(reserves.reserve1_to);
  const reserve2_to = BigNumber(reserves.reserve2_to);

  console.log("reserve1_from " + reserve1_from);
  console.log("reserve2_from " + reserve2_from);
  console.log("reserve1_to " + reserve1_to);
  console.log("reserve2_to " + reserve2_to);

  var frontRunAmount_max = BigNumber(0);
  if (req.body.contractCall.params.amountOutMin) {
    frontRunAmount_max = max_frontRunAmount(
      BigNumber(req.body.value),
      reserve1_from,
      reserve2_from,
      BigNumber(req.body.contractCall.params.amountOutMin)
    );
    frontRunAmount_max = frontRunAmount_max.decimalPlaces(0);
  }

  const gas = BigNumber(req.body.gas);
  const totalGas = BigNumber(req.body.gas)
    .times(BigNumber(req.body.gasPrice))
    .times(BigNumber(2));

  const expectedProfit_max = expectedProfit(
    frontRunAmount_max,
    BigNumber(req.body.value),
    reserve1_from,
    reserve2_from,
    0,
    0
  );
  const profitAfterGas_max = expectedProfit_max - totalGas
  console.log("frontRunAmount_max " + frontRunAmount_max);
  console.log("profitAfterGas_max " + profitAfterGas_max);

  const switchAmount = switchValue(
    frontRunAmount_max,
    reserve1_from,
    reserve2_from,
    reserve1_to,
    reserve2_to,
    totalGas
  );

  const profit = switchProfit(
    frontRunAmount_max,
    switchAmount,
    reserve1_from,
    reserve2_from,
    reserve1_to,
    reserve2_to
  );

  const deadLine = BigNumber(req.body.contractCall.params.deadline).minus(
    BigNumber(5)
  );

  const actualTime = BigNumber(new Date().getTime()).dividedToIntegerBy(
    BigNumber(1000)
  );

  const notExpired = actualTime.isLessThan(deadLine);

  if (req.body.status === "pending") {
    pendingData[req.body.hash] = {
      reserve1_from_pending: reserve1_from_pending,
      reserve2_from_pending:reserve2_from_pending,
      reserve1_to_pending:reserve1_to_pending,
      reserve2_to_pending: reserve2_to_pending,
      totalGas: totalGas,
      frontRunAmount_max: frontRunAmount_max,
      profitAfterGas_max: profitAfterGas_max,
      mode: mode,
      acceptable: 0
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

    console.log("");
  }

  // SPOT VIABLE PENDING TRANSACTION
  // SPOT VIABLE PENDING TRANSACTION
  // SPOT VIABLE PENDING TRANSACTION

  if (
    intrade === 0 &&
    req.body.status === "pending" &&
    notExpired &&
    allowedTokens.includes(token2address.toLowerCase())
  ) {
    const startTime = new Date();
    intrade = 1;
    var reqbodyhash = req.body.hash;
    _.set(pendingData, reqbodyhash + ".acceptable", 1);
    console.log("");
    console.log("");



                                                            function pricelog() {
                                                              if (intrade === 1) {
                                                                const time = new Date();

                                                                const reserves = await getReserves(mode, token1address, token2address);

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
                                                                              reserves.reserve1_from +
                                                                              "," +
                                                                              reserves.reserve2_from +
                                                                              "," +
                                                                              reserves.reserve1_to +
                                                                              "," +
                                                                              reserves.reserve2_to +
                                                                              "," +
                                                                              token2address +
                                                                              "," +
                                                                              "\r\n",
                                                                            function (err) {
                                                                              if (err) throw err;
                                                                            }
                                                                          );
                                                                       
                                                                  });
                                                                setTimeout(pricelog, 250);
                                                              }
                                                            }

                                                            pricelog();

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
                  token1symbol = result;
                  tokenContract2.methods
                    .symbol()
                    .call()
                    .then(function (result2) {
                      token2symbol = result2;
                      if (req.body.hash in pendingData) {
                        LogAll(
                          req,
                          token1symbol,
                          token2symbol,
                          pendingData[req.body.hash].reserve1_from_pending,
                          pendingData[req.body.hash].reserve2_from_pending,
                          pendingData[req.body.hash].reserve1_to_pending,
                          pendingData[req.body.hash].reserve2_to_pending,
                          reserve1_from_pending,
                          reserve2_from_pending,
                          reserve1_to_pending,
                          reserve2_to_pending,
                          pendingData[req.body.hash].totalGas,
                          pendingData[req.body.hash].frontRunAmount_max,
                          pendingData[req.body.hash].profitAfterGas_max,
                          spotTime,
                          tokenAllowed,
                          mode,
                          pendingData[req.body.hash].acceptable
                        );
                      }
                      if (req.body.status != "pending") {
                        delete pendingData[req.body.hash];
                      }
                    });
                });
              //LOG
              //LOG
              //LOG





   // exec("start redalert.mp3", (error, stdout, stderr) => {});
  }

  res.status(200).end();
});

console.log("letsgo");
console.log("");
// Start express on the defined port
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
