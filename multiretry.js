// Require express and body-parser
import express from "express";
import util from "util";

import bodyParser from "body-parser";
import Web3 from "web3";
import fs, { promises } from "fs";
//import BigNumber from "big-integer";

import lineReader from "line-reader";
import abiDecoder from "abi-decoder";

import UniswapFactoryABI from "./uniswapFactoryAbi.js";
import UniswapTokenPairABI from "./uniswapTokenPairABI.js";
import UniswapRouterABI from "./uniswapRouterABI.js";
import UniswapTokenABI from "./uniswapTokenABI.js";
import BalancerABI from "./balancerABI.js";
import BancorABI from "./bancorABI.js";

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
const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";
const token1address = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";

//////////////////////////////////////////
const token2address = "0x0bc529c00C6401aEF6D220BE8C6Ea1667F6Ad93e";
const finalAmount = BigNumber(2404996559542015754);
const pairAddress_to = "0xC0Fc2E4CbAF48b36948971C4AFD487a90272Ddfe";
/////////////////////////////////////////

const requiredEthAmount = BigNumber(42).times(1000000000000000000);

import { createRequire } from "module";

const require = createRequire(import.meta.url);
const BancorSDK = require("bancor-sdk").SDK;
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
  gasStationTraderPrice,
  maxTries
) => {
  const tokenContract = new web3.eth.Contract(ERC20ABI, token2address);
  var tries = 0;

  const uniTrade = () => {
    console.log("execute uniTrade");
  };
  // Kontrakt1.methods
  //   .backUni(requiredEthAmount, token2address)
  //   .send({
  //     from: bsWallet[0].address,
  //     gas: gas.times(BigNumber(2)),

  //     gasPrice: BigNumber(gasStationTraderPrice),
  //     value: 0,
  //   });

  const sushiTrade = () => {
    console.log("execute sushiTrade");
  };
  //  Kontrakt1.methods
  //   .backSushi(requiredEthAmount, token2address)
  //   .send({
  //     from: bsWallet[0].address,
  //     gas: gas.times(BigNumber(2)),

  //     gasPrice: BigNumber(gasStationTraderPrice),
  //     value: 0,
  //   });

  const balancer2Trade = () => {
    console.log("execute balancer2Trade");
  };
  // Kontrakt1.methods
  // .backBalancer2(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });

  const balancer3Trade = () => {
    console.log("execute balancer3Trade");
  };
  // Kontrakt1.methods
  // .backBalancer3(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });
  const balancer4Trade = () => {
    console.log("execute balancer4Trade");
  };
  // Kontrakt1.methods
  // .backBalancer4(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });
  const balancer5Trade = () => {
    console.log("execute balancer5Trade");
  };
  // Kontrakt1.methods
  // .backBalancer5(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });

  const uniWBTCTrade = () => {
    console.log("execute uniDAITrade");
  };
  // Kontrakt1.methods
  // .backUniWBTC(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });

  const uniDAITrade = () => {
    console.log("execute uniDAITrade");
  };
  // Kontrakt1.methods
  // .backUniDAI(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });
  const uniUSDCTrade = () => {
    console.log("execute uniUSDCTrade");
  };
  // Kontrakt1.methods
  // .backUniUSDC(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });
  const uniUSDTTrade = () => {
    console.log("execute uniUSDTTrade");
  };
  // Kontrakt1.methods
  // .backUniUSDT(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });

  const sushiWBTCTrade = () => {
    console.log("execute uniDAITrade");
  };
  // Kontrakt1.methods
  // .backSushiWBTC(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });

  const sushiDAITrade = () => {
    console.log("execute uniDAITrade");
  };
  // Kontrakt1.methods
  // .backSushiDAI(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });
  const sushiUSDCTrade = () => {
    console.log("execute sushiUSDCTrade");
  };
  // Kontrakt1.methods
  // .backSushiUSDC(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });
  const sushiUSDTTrade = () => {
    console.log("execute sushiUSDtTrade");
  };
  // Kontrakt1.methods
  // .backSushiUSDT(requiredEthAmount, token2address)
  // .send({
  //   from: bsWallet[0].address,
  //   gas: gas.times(BigNumber(2)),

  //   gasPrice: BigNumber(gasStationTraderPrice),
  //   value: 0,
  // });

  var tries = 0;

  tokenContract.methods
    .balanceOf(KONTRAKTADRESA)
    .call()
    .then((otherTokenAmount) => {
      otherTokenAmount = BigNumber(1000000000000000000);
      console.log(" Chcem zmenit " + otherTokenAmount + " na ETH s5 ");
      console.log("0:uni")
      console.log("1:sushi")
      console.log("2:balancer2")
      console.log("3:balancer3")
      console.log("4:balancer4")
      console.log("5:balancer5")
      console.log("6:uniDAI")
      console.log("7:uniUSDC")
      console.log("8:uniUSDT")
      console.log("9:uniWBTC")
      console.log("10:sushiDai")
      console.log("11:sushiUSDC")
      console.log("12:sushiUSDT")
      console.log("13:sushiWBTC")
     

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

            // const bancorContract = new web3.eth.Contract(
            //   BancorABI,
            //   "0x2F9EC37d6CcFFf1caB21733BdaDEdE11c823cCB0"
            // );

            // const initializeSDK = async () => {
            //   const settings = {
            //     // optional, mandatory when interacting with the ethereum mainnet
            //     ethereumNodeEndpoint:
            //       "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91",
            //     // optional, mandatory when interacting with the EOS mainnet
            //     eosNodeEndpoint: "<eos node endpoint>",
            //   };

            //   const SDK = await BancorSDK.create(settings);
            //   return SDK;
            // };
            // const sourceToken = {
            //   blockchainType: "ethereum",
            //   blockchainId: "0x6b175474e89094c44da98b954eedeac495271d0f",
            // };
            // const targetToken = {
            //   blockchainType: "ethereum",
            //   blockchainId: "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
            // };
            // const trade = async (amount) => {
            //   const sdk = await initializeSDK();
            //   const path = await sdk.pricing.getPathAndRate(
            //     sourceToken,
            //     targetToken,
            //     "1.0"
            //   );
            //   console.log(path);
            //   const minReturn = await bancorContract.methods.rateByPath(path, amount);
            //   console.log(minReturn)
            // };
            // trade();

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

            const uniAmountDAI = uniContract.methods
              .getAmountsOut(otherTokenAmount, [
                token2address,
                daiAddress,
                token1address,
              ])
              .call();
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
            const sushiAmountDAI = sushiContract.methods
              .getAmountsOut(otherTokenAmount, [
                token2address,
                daiAddress,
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

            const uniAmountWBTC = uniContract.methods
              .getAmountsOut(otherTokenAmount, [
                token2address,
                wbtcAddress,
                token1address,
              ])
              .call();

            // const sushiAmountWBTC = sushiContract.methods
            //   .getAmountsOut(otherTokenAmount, [
            //     token2address,
            //     wbtcAddress,
            //     token1address,
            //   ])
            //   .call();
              
            Promise.allSettled([
              uniAmount,
              sushiAmount,
              balancerAmount2,
              balancerAmount3,
              balancerAmount4,
              balancerAmount5,
              uniAmountDAI,
              uniAmountUSDC,
              uniAmountUSDT,
              uniAmountWBTC,
              sushiAmountDAI,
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

              console.log(results[7])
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
              var string =
                "\x1b[46m" +
                requiredEthAmount
                  .div(BigNumber(1000000000000000000))
                  .decimalPlaces(4) +
                "\x1b[0m" +
                " ";
              for (let i = 0; i < returnValues.length; i++) {
                string =
                  string +
                  i +
                  ": " +
                  (largestIndex === i
                    ? returnValues[i].isGreaterThan(
                        requiredEthAmount.times(BigNumber(0.98))
                      )
                      ? "\x1b[42m" +
                        returnValues[i]
                          .div(BigNumber(1000000000000000000))
                          .decimalPlaces(4) +
                        "\x1b[0m"
                      : returnValues[i].isGreaterThan(
                          requiredEthAmount.times(BigNumber(0.96))
                        )
                      ? "\x1b[103m" +
                        "\x1b[30m" +
                        returnValues[i]
                          .div(BigNumber(1000000000000000000))
                          .decimalPlaces(4) +
                        "\x1b[0m"
                      : "\x1b[41m" +
                        returnValues[i]
                          .div(BigNumber(1000000000000000000))
                          .decimalPlaces(4) +
                        "\x1b[0m"
                    : returnValues[i]
                        .div(BigNumber(1000000000000000000))
                        .decimalPlaces(4)) +
                  "    ";
              }
             
              console.log(tries + " " + string)

              switch(largestIndex) {
                case 0:
                  chosenTrade = uniTrade
                  break;
                  case 1:
                    chosenTrade = sushiTrade
                    break;
                    case 2:
                  chosenTrade = balancer2Trade
                  break;
                  case 3:
                  chosenTrade = balancer3Trade
                  break;
                  case 4:
                  chosenTrade = balancer4Trade
                  break;
                  case 5:
                  chosenTrade = balancer5Trade
                  break;
                  case 6:
                  chosenTrade = uniDAITrade
                  break;
                  case 7:
                  chosenTrade = uniUSDCTrade
                  break;
                  case 8:
                  chosenTrade = uniUSDTTrade
                  break;
                  case 9:
                  chosenTrade = uniWBTCTrade
                  break;
                  case 10:
                  chosenTrade = sushiDAITrade
                  break;
                  case 11:
                  chosenTrade = sushiUSDCTrade
                  break;
                  case 12:
                  chosenTrade = sushiUSDTTrade
                  break;
                  case 13:
                  chosenTrade = sushiWBTCTrade
                  break;
                default:
                  
              }

              if (returnValues[largestIndex].isGreaterThan(requiredEthAmount)) {
                //chosenTrade();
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


export default multiRetry