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

var web3ws2 = new Web3();
web3ws2.setProvider(
  new Web3.providers.WebsocketProvider("ws://localhost:8545")
);

var tokenTracked = daiAddress;
var counter2 = 0;

web3Ws.eth
  .subscribe("pendingTransactions", function (error, result) {
    if (error) console.log("error z nody 1" + error);
  })
  .on("data", function (transaction) {
    try {
      if (counter2 % 1000 === 0) console.log(counter2);
      counter2++;

      // console.log(transaction);
      web3Ws.eth.getTransaction(transaction).then(function (tx) {
        if (tx != null) {
          // console.log("sme inFS " + tx.hash);
          // console.log(tx);
          // if (
          //   tx.input != null &&
          //   (tx.input
          //     .toString()
          //     .toLowerCase()
          //     .includes(tokenTracked.toLowerCase().substring(2)) ||
          //     tx.input
          //       .toString()
          //       .toLowerCase()
          //       .includes(poolTracked.toLowerCase().substring(2)))
          // ) {
          // console.log(tx);
          if (
            tx.to.toLowerCase() ===
            "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D".toLowerCase()
          )
            var txObject = {
              from: tx.from,
              to: tx.to,
              data: tx.input,
              // value: tx.value,
            };
          // web3ws2.currentProvider.send(
          //   {
          //     method: "debug_traceCall",
          //     params: [txObject, "0x0", {}],
          //     jsonrpc: "2.0",
          //     id: "2",
          //   },
          //   function (err, result) {
          //     //console.log("resCall");
          //     console.log(result);
          //     // console.log(err);
          //     // if (result.result.structLogs.length > 0) {
          //     //   console.log(tx.hash);
          //     //   console.log(result.result.structLogs);
          //     // }
          //   }
          // );
          web3ws2.currentProvider.send(
            {
              method: "debug_traceTransaction",
              params: [tx.hash, { tracer: "callTracer" }],
              jsonrpc: "2.0",
              id: "2",
            },
            function (err, result) {
              console.log("resTrans");
              console.log(JSON.stringify(result));
            }
          );
        }
        //}
      });
    } catch (error) {
      console.log("error z nody 2" + error);
    }
  });
