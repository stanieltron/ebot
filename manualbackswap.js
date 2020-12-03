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

const app = express();
const PORT = 3000;
app.use(bodyParser.json());

var web31 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

let password = "bohatier";

// wallet reading from file

let rawdata1 = fs.readFileSync("walletbs.json");
let keystoreArray1 = JSON.parse(rawdata1);
let bsWallet = web31.eth.accounts.wallet.decrypt(keystoreArray1, password1);

const KONTRAKTADRESA = "0x9346989Fe321c0bbD1e17E0176ac51e9CFcea700";

const Kontrakt1 = new web31.eth.Contract(tradehelperABI, KONTRAKTADRESA);

const tokenadresa = "";

const routerContractU = new web31.eth.Contract(
  UniswapRouterABI,
  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
);
const factoryContractU = new web3.eth.Contract(
  UniswapFactoryABI, // import the contracts's ABI and use it here
  "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f"
);

const tokenContract = new web3.eth.Contract(ERC20ABI, token2address);
var reserve1 = 0;
var reserve2 = 0;
var pairadresa = "";
factoryContractU.methods
  .getPair("0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2", tokenadresa)
  .call()
  .then(function (result) {
    pairadresa = result;

    const tokenPairContract_to = new web3.eth.Contract(
      UniswapTokenPairABI, // import the contracts's ABI and use it here
      pairadresa
    );

    tokenPairContract_to.methods
      .getReserves()
      .call()
      .then(async function (result) {
        tokenPairContract_to.methods
          .token0()
          .call()
          .then(async function (result2) {
            if (token1address.toLowerCase() === result2.toLowerCase()) {
              reserve1 = BigNumber(result._reserve0);
              reserve2 = BigNumber(result._reserve1);
            } else {
              reserve1 = BigNumber(result._reserve1);
              reserve2 = BigNumber(result._reserve0);
            }
            tokenContract.methods
              .balanceOf(KONTRAKTADRESA)
              .call()
              .then((otherTokenAmount) => {
                const minamount = amountOut(
                  otherTokenAmount,
                  reserve2,
                  reserve1
                );

                Kontrakt1.methods
                  .back(
                    minamount,
                    [tokenadresa, "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2"],
                    BigNumber(actualTime).plus(BigNumber(18)),
                    "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                    BigNumber(9234567891234567891234567)
                  )
                  .send({
                    from: bsWallet[0].address,
                    gas: BigNumber(540000),

                    gasPrice: BigNumber(50000000000),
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
              });
          });
      });
  });
