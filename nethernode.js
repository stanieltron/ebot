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

var weblocal = new Web3(
  new Web3.providers.HttpProvider("http://localhost:8545")
);
var weblocal2 = new Web3(
  new Web3.providers.WebsocketProvider("ws://localhost:8545")
);

weblocal.eth.getPendingTransactions().then((pendings) => {
  console.log(
    "vidim tolko pending transactions na mainnete od mojej local nethermind nody: " +
      pendings.length
  );
});

weblocal2.eth
  .subscribe("pendingTransactions", function (error, result) {
    if (!error) console.log(result);
  }).on("connected", function (subscriptionId) {
    console.log(subscriptionId);
})
  .on("data", function (transaction) {
    console.log(transaction);
  });

// weblocal2.eth.filter("pending").watch(function (error, result) {
//   if (!error) {
//     console.log(result);
//   }
// });
