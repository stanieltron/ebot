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

web3.eth.accounts.wallet.create(1);
let encryptedWallet = web3.eth.accounts.wallet.encrypt(password);
fs.writeFile("wallet.json", JSON.stringify(encryptedWallet), function (
  err,
  data
) {
  if (err) {
    return console.log(err);
  }
  console.log(JSON.stringify(encryptedWallet));
});
