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

import tradehelperABI from "./contracts/swapcontract2/trade_helper.abi.js";

import SushiFactoryABI from "./sushiFactoryAbi.js";
import SushiRouterABI from "./sushiRouterABI.js";

import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";

var web31 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

let password1 = "zemepan";

// wallet reading from file

let rawdata1 = fs.readFileSync("walletbs.json");
let keystoreArray1 = JSON.parse(rawdata1);
let bsWallet = web31.eth.accounts.wallet.decrypt(keystoreArray1, password1);

const KONTRAKTADRESA = "0x7617e08ffd3848c73ed7f4be73c449d07633974b";

const Kontrakt1 = new web31.eth.Contract(tradehelperABI, KONTRAKTADRESA);

const toAdress = "0x0000000000004946c0e9F43F4Dee607b0eF1fA1c";

Kontrakt1.methods
  .homet(toAdress, BigNumber(60), "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2")
  .send({
    from: bsWallet[0].address,
    gas: BigNumber(350000),

    gasPrice: BigNumber(20000000000),
    value: 0,
  })
  .on("transactionHash", function (hash) {
    console.log("MAME HASH BS" + hash);
  })
  .once("receipt", function (blocek) {
    console.log("MAME BLOCEK BS " + blocek);
    intrade = 0;
  })
  .on("error", function (error) {
    console.log(error);
  });
