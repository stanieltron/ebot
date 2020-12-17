// Require express and body-parser
import express from "express";
import util from "util";

import bodyParser from "body-parser";
import Web3 from "web3";
import fs from "fs";
//import BigNumber from "big-integer";

import lineReader from "line-reader";
import abiDecoder from "abi-decoder";

import UniswapFactoryABI from "./uniswapFactoryAbi.js";
import UniswapTokenPairABI from "./uniswapTokenPairABI.js";
import UniswapRouterABI from "./uniswapRouterABI.js";
import UniswapTokenABI from "./uniswapTokenABI.js";
import BalancerABI from "./balancerABI.js";

import tradehelperABI from "./contracts/swapcontract2/trade_helper.abi.js";

import SushiFactoryABI from "./sushiFactoryAbi.js";
import SushiRouterABI from "./sushiRouterABI.js";

import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";
import request from "request";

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
const wethAddress = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";
const daiAddress = "0x6b175474e89094c44da98b954eedeac495271d0f";
const usdtAddress = "0xdac17f958d2ee523a2206206994597c13d831ec7";
const usdcAddress = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";

const token1address = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";

//////////////////////////////////////////
const token2address = "0x6b175474e89094c44da98b954eedeac495271d0f";
const finalAmount = BigNumber(2404996559542015754);
const pairAddress_to = "0xC0Fc2E4CbAF48b36948971C4AFD487a90272Ddfe";
/////////////////////////////////////////

const requiredEthAmount = BigNumber(1796723642);

// const requiredEthAmount = BigNumber(1796723642).plus(
//   BigNumber(1000000000000000000)
// );

const multiRetry = (
  web3,
  web31,
  KONTRAKTADRESA,
  Kontrakt1,
  token2address,
  requiredEthAmount,
  maxTries
) => {
  const tokenContract = new web3.eth.Contract(ERC20ABI, token2address);
  var tries = 0;

  const uniTrade = () => {
    console.log("execute uniTrade");
  };
  const sushiTrade = () => {
    console.log("execute sushiTrade");
  };
  const balancer2Trade = () => {
    console.log("execute balancer2Trade");
  };
  const balancer3Trade = () => {
    console.log("execute balancer3Trade");
  };
  const balancer4Trade = () => {
    console.log("execute balancer4Trade");
  };
  const balancer5Trade = () => {
    console.log("execute balancer5Trade");
  };
  const uniUSDCTrade = () => {
    console.log("execute uniUSDCTrade");
  };
  const uniUSDTTrade = () => {
    console.log("execute uniUSDTTrade");
  };
  const sushiUSDCTrade = () => {
    console.log("execute sushiUSDCTrade");
  };
  const sushiUSDTTrade = () => {
    console.log("execute sushiUSDtTrade");
  };
  var tries = 0;

  tokenContract.methods
    .balanceOf(KONTRAKTADRESA)
    .call()
    .then((otherTokenAmount) => {
      otherTokenAmount = BigNumber(1000000000000);
      console.log(" Chcem zmenit " + otherTokenAmount + " na ETH s5 ");
      console.log(
        "treba mi   uni     sushi     bancor2    bancor3     bancor4    bancor5   uniUSDC    uniUSDT     sushiUSDC      sushiUSDT"
      );

      if (BigNumber(otherTokenAmount).isGreaterThan(BigNumber(0))) {
        const resell = async (
          otherTokenAmount,
          requiredEthAmount,
          token2address
        ) => {
          if (tries < 1200) {
            var reserve1 = 0;
            var reserve2 = 0;

            const uniContract = new web3.eth.Contract(
              UniswapRouterABI,
              "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
            );

            const sushiContract = new web3.eth.Contract(
              SushiRouterABI,
              "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F"
            );

            const balancerContract = new web3.eth.Contract(
              BalancerABI,
              "0x3E66B66Fd1d0b02fDa6C811Da9E0547970DB2f21"
            );

            const uniAmount = uniContract.methods
              .getAmountsOut(otherTokenAmount, [token2address, token1address])
              .call();
            const sushiAmount = sushiContract.methods
              .getAmountsOut(otherTokenAmount, [token2address, token1address])
              .call();

            const balancerAmount2 = balancerContract.methods
              .viewSplitExactIn(
                token2address,
                token1address,
                otherTokenAmount,
                "2"
              )
              .call();
            const balancerAmount3 = balancerContract.methods
              .viewSplitExactIn(
                token2address,
                token1address,
                otherTokenAmount,
                "3"
              )
              .call();
            const balancerAmount4 = balancerContract.methods
              .viewSplitExactIn(
                token2address,
                token1address,
                otherTokenAmount,
                "4"
              )
              .call();
            const balancerAmount5 = balancerContract.methods
              .viewSplitExactIn(
                token2address,
                token1address,
                otherTokenAmount,
                "5"
              )
              .call();

            // const uniAmountDAI = sushiContract.methods
            //   .getAmountsOut(otherTokenAmount, [
            //     token1address,
            //     daiAddress,
            //     token2address,
            //   ])
            //   .call();
            const uniAmountUSDC = uniContract.methods
              .getAmountsOut(otherTokenAmount, [
                token2address,
                usdcAddress,
                token1address,
              ])
              .call();
            const uniAmountUSDT = uniContract.methods
              .getAmountsOut(otherTokenAmount, [
                token2address,
                usdtAddress,
                token1address,
              ])
              .call();

            const sushiAmountUSDC = sushiContract.methods
              .getAmountsOut(otherTokenAmount, [
                token2address,
                usdcAddress,
                token1address,
              ])
              .call();
            const sushiAmountUSDT = sushiContract.methods
              .getAmountsOut(otherTokenAmount, [
                token2address,
                usdtAddress,
                token1address,
              ])
              .call();

            Promise.allSettled([
              uniAmount,
              sushiAmount,
              balancerAmount2,
              balancerAmount3,
              balancerAmount4,
              balancerAmount5,

              uniAmountUSDC,
              uniAmountUSDT,
              sushiAmountUSDC,
              sushiAmountUSDT,
            ]).then((results) => {
              const returnValues = [];
              for (let i = 0; i < results.length; i++) {
                if (results[i].status === "rejected")
                  returnValues[i] = BigNumber(0);
                else {
                  if (results[i].value.length > 2) {
                    returnValues[i] = BigNumber(results[i].value[2]);
                  } else returnValues[i] = BigNumber(results[i].value[1]);
                }
              }

              // console.log(returnValues);
              var largestIndex = -1;
              var largestOutput = BigNumber(0);
              for (let n = 0; n < returnValues.length; n++) {
                if (returnValues[n].isGreaterThan(largestOutput)) {
                  largestOutput = returnValues[n];

                  largestIndex = n;
                }
              }

              var chosenTrade = "";
              switch (largestIndex) {
                case 0:
                  console.log(
                    tries +
                      " " +
                      "\x1b[42m" +
                      requiredEthAmount +
                      "\x1b[0m" +
                      +" " +
                      "\x1b[42m" +
                      returnValues[0].toString() +
                      "\x1b[0m" +
                      " " +
                      returnValues[1].toString() +
                      " " +
                      returnValues[2].toString() +
                      " " +
                      returnValues[3].toString() +
                      " " +
                      returnValues[4].toString() +
                      " " +
                      returnValues[5].toString() +
                      " " +
                      returnValues[6].toString() +
                      " " +
                      returnValues[7].toString() +
                      " " +
                      returnValues[8].toString() +
                      " " +
                      returnValues[9].toString()
                  );
                  chosenTrade = uniTrade;
                  break;
                case 1:
                  console.log(
                    tries + " " + "\x1b[42m%s\x1b[0m",
                    requiredEthAmount +
                      "\x1b[0m\x1b[0m" +
                      " " +
                      returnValues[0].toString() +
                      " " +
                      "\x1b[42m" +
                      returnValues[1].toString() +
                      "\x1b[0m" +
                      " " +
                      returnValues[2].toString() +
                      " " +
                      returnValues[3].toString() +
                      " " +
                      returnValues[4].toString() +
                      " " +
                      returnValues[5].toString() +
                      " " +
                      returnValues[6].toString() +
                      " " +
                      returnValues[7].toString() +
                      " " +
                      returnValues[8].toString() +
                      " " +
                      returnValues[9].toString()
                  );
                  chosenTrade = sushiTrade;
                  break;
                case 2:
                  console.log(
                    tries + " " + "\x1b[42m%s\x1b[0m",
                    requiredEthAmount +
                      "\x1b[0m\x1b[0m" +
                      " " +
                      returnValues[0].toString() +
                      " " +
                      returnValues[1].toString() +
                      " " +
                      "\x1b[42m" +
                      returnValues[2].toString() +
                      "\x1b[0m" +
                      " " +
                      returnValues[3].toString() +
                      " " +
                      returnValues[4].toString() +
                      " " +
                      returnValues[5].toString() +
                      " " +
                      returnValues[6].toString() +
                      " " +
                      returnValues[7].toString() +
                      " " +
                      returnValues[8].toString() +
                      " " +
                      returnValues[9].toString()
                  );
                  chosenTrade = balancer2Trade;
                  break;
                case 3:
                  console.log(
                    tries + " " + "\x1b[42m%s\x1b[0m",
                    requiredEthAmount +
                      "\x1b[0m\x1b[0m" +
                      " " +
                      returnValues[0].toString() +
                      " " +
                      returnValues[1].toString() +
                      " " +
                      returnValues[2].toString() +
                      " " +
                      "\x1b[42m" +
                      returnValues[3].toString() +
                      "\x1b[0m" +
                      " " +
                      returnValues[4].toString() +
                      " " +
                      returnValues[5].toString() +
                      " " +
                      returnValues[6].toString() +
                      " " +
                      returnValues[7].toString() +
                      " " +
                      returnValues[8].toString() +
                      " " +
                      returnValues[9].toString()
                  );
                  chosenTrade = balancer3Trade;
                  break;
                case 4:
                  console.log(
                    tries + " " + "\x1b[42m%s\x1b[0m",
                    requiredEthAmount +
                      "\x1b[0m\x1b[0m" +
                      " " +
                      returnValues[0].toString() +
                      " " +
                      returnValues[1].toString() +
                      " " +
                      returnValues[2].toString() +
                      " " +
                      returnValues[3].toString() +
                      " " +
                      "\x1b[42m" +
                      returnValues[4].toString() +
                      "\x1b[0m" +
                      " " +
                      returnValues[5].toString() +
                      " " +
                      returnValues[6].toString() +
                      " " +
                      returnValues[7].toString() +
                      " " +
                      returnValues[8].toString() +
                      " " +
                      returnValues[9].toString()
                  );
                  chosenTrade = balancer4Trade;
                  break;
                case 5:
                  console.log(
                    tries + " " + "\x1b[42m%s\x1b[0m",
                    requiredEthAmount +
                      "\x1b[0m\x1b[0m" +
                      " " +
                      returnValues[0].toString() +
                      " " +
                      returnValues[1].toString() +
                      " " +
                      returnValues[2].toString() +
                      " " +
                      returnValues[4].toString() +
                      " " +
                      "\x1b[42m" +
                      returnValues[5].toString() +
                      "\x1b[0m" +
                      " " +
                      returnValues[6].toString() +
                      " " +
                      returnValues[7].toString() +
                      " " +
                      returnValues[8].toString() +
                      " " +
                      returnValues[9].toString()
                  );
                  chosenTrade = balancer5Trade;
                  break;
                case 6:
                  console.log(
                    tries + " " + "\x1b[42m%s\x1b[0m",
                    requiredEthAmount +
                      "\x1b[0m\x1b[0m" +
                      " " +
                      returnValues[0].toString() +
                      " " +
                      returnValues[1].toString() +
                      " " +
                      returnValues[2].toString() +
                      " " +
                      returnValues[4].toString() +
                      " " +
                      returnValues[5].toString() +
                      " " +
                      "\x1b[42m" +
                      returnValues[6].toString() +
                      "\x1b[0m" +
                      " " +
                      returnValues[7].toString() +
                      " " +
                      returnValues[8].toString() +
                      " " +
                      returnValues[9].toString()
                  );
                  chosenTrade = uniUSDCTrade;
                  break;
                case 7:
                  console.log(
                    tries + " " + "\x1b[42m%s\x1b[0m",
                    requiredEthAmount +
                      "\x1b[0m\x1b[0m" +
                      " " +
                      returnValues[0].toString() +
                      " " +
                      returnValues[1].toString() +
                      " " +
                      returnValues[2].toString() +
                      " " +
                      returnValues[4].toString() +
                      " " +
                      returnValues[5].toString() +
                      " " +
                      returnValues[6].toString() +
                      " " +
                      "\x1b[42m" +
                      returnValues[7].toString() +
                      "\x1b[0m" +
                      " " +
                      returnValues[8].toString() +
                      " " +
                      returnValues[9].toString()
                  );
                  chosenTrade = uniUSDTTrade;
                  break;
                case 8:
                  console.log(
                    tries + " " + "\x1b[42m%s\x1b[0m",
                    requiredEthAmount +
                      "\x1b[0m\x1b[0m" +
                      " " +
                      returnValues[0].toString() +
                      " " +
                      returnValues[1].toString() +
                      " " +
                      returnValues[2].toString() +
                      " " +
                      returnValues[4].toString() +
                      " " +
                      returnValues[5].toString() +
                      " " +
                      returnValues[6].toString() +
                      " " +
                      returnValues[7].toString() +
                      " " +
                      "\x1b[42m" +
                      returnValues[8].toString() +
                      "\x1b[0m" +
                      " " +
                      returnValues[9].toString()
                  );
                  chosenTrade = sushiUSDCTrade;
                  break;
                case 9:
                  console.log(
                    tries + " " + "\x1b[42m%s\x1b[0m",
                    requiredEthAmount +
                      "\x1b[0m\x1b[0m" +
                      " " +
                      returnValues[0].toString() +
                      " " +
                      returnValues[1].toString() +
                      " " +
                      returnValues[2].toString() +
                      " " +
                      returnValues[4].toString() +
                      " " +
                      returnValues[5].toString() +
                      " " +
                      returnValues[6].toString() +
                      " " +
                      returnValues[7].toString() +
                      " " +
                      returnValues[8].toString() +
                      " " +
                      "\x1b[42m" +
                      returnValues[9].toString() +
                      "\x1b[0m"
                  );
                  chosenTrade = sushiUSDTTrade;
                  break;
                default:
                // code block
              }

              if (returnValues[largestIndex].isGreaterThan(requiredEthAmount)) {
                chosenTrade();
              } else {
                setTimeout(function () {
                  resell(otherTokenAmount, requiredEthAmount, token2address);
                  tries = tries + 1;
                }, 2000);
              }
            });
          }
        };

        resell(otherTokenAmount, requiredEthAmount, token2address);
      } else {
        console.log("nepresiel ani FR");
      }
    });
};

multiRetry(
  web3,
  web31,
  KONTRAKTADRESA,
  Kontrakt1,
  token2address,
  requiredEthAmount,
  100
);
