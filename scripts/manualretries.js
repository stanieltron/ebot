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
import request from "request";
import {intrade, setIntrade} from "./src/intrade.js"
import {ethStatus, setEthStatus} from "./src/ethStatus.js"

import {
  getReserves,
  expectedProfit,
  switchValue,
  switchProfit,
  max_frontRunAmount,
  amountOut,
} from "./supportFns.js";

var web31 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

var web3 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

let password1 = "zemepan";

// wallet reading from file

let rawdata1 = fs.readFileSync("walletbs.json");
let keystoreArray1 = JSON.parse(rawdata1);
let bsWallet = web31.eth.accounts.wallet.decrypt(keystoreArray1, password1);

const KONTRAKTADRESA = "0xB28032dAD9DB586Aea6e49a8432E6E6bfF30e0C0";

const Kontrakt1 = new web31.eth.Contract(tradehelperABI, KONTRAKTADRESA);

const token1address = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";

//////////////////////////////////////////
const token2address = "0xdc9ac3c20d1ed0b540df9b1fedc10039df13f99c";
const finalAmount = BigNumber(2404996559542015754);
const pairAddress_to = "0xC0Fc2E4CbAF48b36948971C4AFD487a90272Ddfe";
/////////////////////////////////////////

const requiredEthAmount = BigNumber(finalAmount).plus(
  BigNumber(100000000000000000)
);
const tokenContract = new web3.eth.Contract(ERC20ABI, token2address);
var tries = 0;

tokenContract.methods
  .balanceOf(KONTRAKTADRESA)
  .call()
  .then((otherTokenAmount) => {
    console.log(" otherTokenAmount " + otherTokenAmount);
    if (BigNumber(otherTokenAmount).isGreaterThan(BigNumber(0))) {
      const resell = (otherTokenAmount, requiredEthAmount, token2address) => {
        var reserve1 = 0;
        var reserve2 = 0;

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
                if (token1address.toLowerCase() === result2.toLowerCase()) {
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

                if (tries < 20000) {
                  console.log(
                    tries +
                      " ********req vs out " +
                      BigNumber(requiredEthAmount).div(
                        BigNumber(1000000000000000000)
                      ) +
                      " " +
                      BigNumber(amountoutResell).div(
                        BigNumber(1000000000000000000)
                      )
                  );

                  if (
                    BigNumber(amountoutResell).isGreaterThan(
                      BigNumber(requiredEthAmount)
                    )
                  ) {
                    Kontrakt1.methods
                      .backUni(requiredEthAmount, token2address)
                      .send({
                        from: bsWallet[0].address,
                        gas: BigNumber(200000),

                        gasPrice: BigNumber(60000000000),
                        value: 0,
                      })
                      .on("transactionHash", function (hash) {
                        console.log("MAME resell HASH BS " + hash);
                      })
                      .once("receipt", function (blocek) {
                        console.log("MAME resell BLOCEK BS ");
                        setIntrade(0);
                        wethContract.methods
                          .balanceOf(KONTRAKTADRESA)
                          .call()
                          .then((wethOnContract) => {
                            setEthStatus(BigNumber(wethOnContract));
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
                    .backUni(amountoutResell, token2address)
                    .send({
                      from: bsWallet[0].address,
                      gas: BigNumber(200000),
                      //  gasPrice: gasPrice.minus(BigNumber(1000000000)),
                      gasPrice: BigNumber(60000000000),
                      value: 0,
                    })
                    .on("transactionHash", function (hash) {
                      console.log("MAME resell HASH BS " + hash);
                    })
                    .once("receipt", function (blocek) {
                      console.log("MAME resell BLOCEK BS ");
                      setIntrade(0);
                      wethContract.methods
                        .balanceOf(KONTRAKTADRESA)
                        .call()
                        .then((wethOnContract) => {
                          setEthStatus(BigNumber(wethOnContract));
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
      setIntrade(0);
    }
  });
