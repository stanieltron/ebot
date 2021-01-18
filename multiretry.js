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

import tradehelperABI from "./contracts/swapcontract3/trade_helper.abi.js";

import SushiFactoryABI from "./sushiFactoryAbi.js";
import SushiRouterABI from "./sushiRouterABI.js";

import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";
import { intrade, setIntrade } from "./src/intrade.js";
import { ethStatus, setEthStatus } from "./src/ethStatus.js";
import { fsEthUsed, setFsEthUsed } from "./src/fsEthUsed.js";
//import { requiredEthAmount, setRequiredAmount} from "./src/requiredEthAmount"
import request from "request";

import { maxGassTracked, setMaxGassTracked } from "./src/maxGassTracked.js";
import { tokenTracked, setTokenTracked } from "./src/tokenTracked.js";
import { poolTracked, setPoolTracked } from "./src/poolTracked.js";
import { inFs, setInFs } from "./src/inFs.js";
import { fsGassUsed, setFsGassUsed } from "./src/fsGassUsed.js";

import {
  getReserves,
  expectedProfit,
  switchValue,
  switchProfit,
  max_frontRunAmount,
  amountOut,
} from "./supportFns.js";

// var web31 = new Web3(
//   "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
// );

var web31 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

var web3 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

let password = "bohatier";
let password1 = "zemepan";
// wallet reading from file
let rawdata = fs.readFileSync("wallet.json");
let keystoreArray = JSON.parse(rawdata);

let rawdata1 = fs.readFileSync("walletbs.json");
let keystoreArray1 = JSON.parse(rawdata1);
let mainWallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password);
let bsWallet = web31.eth.accounts.wallet.decrypt(keystoreArray1, password1);

const KONTRAKTADRESA = "0x8F7cd86e399194972783f5b022FF25AAA4899780";

const Kontrakt1 = new web31.eth.Contract(tradehelperABI, KONTRAKTADRESA);
const Kontrakt = new web3.eth.Contract(tradehelperABI, KONTRAKTADRESA);

const wethAddress = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";
const daiAddress = "0x6b175474e89094c44da98b954eedeac495271d0f";
const usdtAddress = "0xdac17f958d2ee523a2206206994597c13d831ec7";
const usdcAddress = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";
const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";
const token1address = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";

//////////////////////////////////////////
const token2address = "0x6e36556b3ee5aa28def2a8ec3dae30ec2b208739";

const pairAddress_to = "0xC0Fc2E4CbAF48b36948971C4AFD487a90272Ddfe";
/////////////////////////////////////////

import { createRequire } from "module";

const require = createRequire(import.meta.url);

// const requiredEthAmount = BigNumber(1796723642).plus(
//   BigNumber(1000000000000000000)
// );

//from sushi , uni = selfexplanatory
//mode 1 = frontswap, mode 2 = backswap
//situation 1 = 1block, situation 2 = medzisituacia

export const multiRetry = async (
  tradeInFrom,
  situation,
  mode,
  amount,
  Kontrakt,
  Kontrakt1,
  FSwallet,
  BSwallet,
  token1address,
  token2address,
  requiredEthAmount,
  FSgasPrice,
  BSgasPrice,
  ethUsed,
  maxTries
) => {
  console.log("starting multiretry ");
  console.log("tradeInFrom " + tradeInFrom);
  console.log("situation " + situation);
  console.log("mode " + mode);
  console.log("amount " + amount);

  console.log("token1address " + token1address);
  console.log("token2address " + token2address);
  console.log("requiredEthAmount " + requiredEthAmount);
  console.log("FSgasPrice " + FSgasPrice);
  console.log("BSgasPrice " + BSgasPrice);
  console.log("ethUsed " + ethUsed);
  console.log("maxTries " + maxTries);
  var tries = 0;
  setIntrade(1);
  const tokenContract = new web3.eth.Contract(ERC20ABI, token2address);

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

  var tries = 0;

  await tokenContract.methods
    .balanceOf(KONTRAKTADRESA)
    .call()
    .then((otherTokenAmount) => {
      // otherTokenAmount = BigNumber(1000000000000000000)
      console.log(
        " Chcem zmenit " +
          otherTokenAmount +
          " " +
          token2address +
          " othertokenov na ETH s5 "
      );
      //ked frontswap, za otherTokenAmount tj kolko predavame, sa povazuje amount - tj kolko vkladame do FS
      if (mode === 1) {
        otherTokenAmount = amount;
      }
      if (maxTries === 0 && situation === 1 && mode === 2) {
        otherTokenAmount = BigNumber(10000000000000);
      }

      // console.log("amount: " + amount.div(BigNumber(1000000000000000000)));

      // console.log("0:uni");
      // console.log("1:sushi");
      // console.log("2:balancer2");
      // console.log("3:balancer3");
      // console.log("4:balancer4");
      // console.log("5:balancer5");
      // console.log("6:uniDAI");
      // console.log("7:uniUSDC");
      // console.log("8:uniUSDT");
      // console.log("9:uniWBTC");
      // console.log("10:sushiDai");
      // console.log("11:sushiUSDC");
      // console.log("12:sushiUSDT");
      // console.log("13:sushiWBTC");

      if (BigNumber(otherTokenAmount).isGreaterThan(BigNumber(0))) {
        const resell = async (
          otherTokenAmount,
          requiredEthAmount,
          token2address
        ) => {
          const uniTrade = () => {
            if (mode === 1) {
              console.log("execute FRONT uniTrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontUni(amount, requiredEthAmount, [
                  token1address,
                  token2address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(200000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              console.log("execute back uniTrade");
              console.log(" requiring " + requiredEthAmount);
              return Kontrakt1.methods
                .backUni(requiredEthAmount, [token2address, token1address])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(200000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const sushiTrade = () => {
            if (mode === 1) {
              console.log("execute front sushiTrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontSushi(amount, requiredEthAmount, [
                  token1address,
                  token2address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(200000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              console.log("execute back sushiTrade");
              console.log(" requiring " + requiredEthAmount);
              return Kontrakt1.methods
                .backSushi(requiredEthAmount, [token2address, token1address])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(200000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const balancer2Trade = () => {
            if (mode === 1) {
              console.log("execute front balancer2Trade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontBalancer2(
                  amount,
                  requiredEthAmount,
                  token2address,
                  BigNumber(2)
                )
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(400000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              console.log("execute back balancer2Trade");
              return Kontrakt1.methods
                .backBalancer2(requiredEthAmount, token2address, BigNumber(2))
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(400000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const balancer3Trade = () => {
            if (mode === 1) {
              console.log("execute front balancer3Trade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontBalancer3(
                  amount,
                  requiredEthAmount,
                  token2address,
                  BigNumber(3)
                )
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(500000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backBalancer3(requiredEthAmount, token2address, BigNumber(3))
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(500000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const balancer4Trade = () => {
            if (mode === 1) {
              console.log("execute front balancer4Trade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontBalancer4(
                  amount,
                  requiredEthAmount,
                  token2address,
                  BigNumber(4)
                )
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(600000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backBalancer4(requiredEthAmount, token2address, BigNumber(4))
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(600000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const balancer5Trade = () => {
            if (mode === 1) {
              console.log("execute front balancer5Trade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontBalancer5(
                  amount,
                  requiredEthAmount,
                  token2address,
                  BigNumber(5)
                )
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(700000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backBalancer5(requiredEthAmount, token2address, BigNumber(5))
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(700000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const uniDAITrade = () => {
            if (mode === 1) {
              console.log("execute front uniDAITrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontUniDAI(amount, requiredEthAmount, [
                  token1address,
                  daiAddress,
                  token2address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backUniDAI(requiredEthAmount, [
                  token2address,
                  daiAddress,
                  token1address,
                ])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const uniUSDCTrade = () => {
            if (mode === 1) {
              console.log("execute front uniUSDCTrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontUniUSDC(amount, requiredEthAmount, [
                  token1address,
                  usdcAddress,
                  token2address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backUniUSDC(requiredEthAmount, [
                  token2address,
                  usdcAddress,
                  token1address,
                ])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const uniUSDTTrade = () => {
            if (mode === 1) {
              console.log("execute front uniUSDTTrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontUniUSDT(amount, requiredEthAmount, [
                  token1address,
                  usdtAddress,
                  token2address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backUniUSDT(requiredEthAmount, [
                  token2address,
                  usdtAddress,
                  token1address,
                ])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const uniWBTCTrade = () => {
            if (mode === 1) {
              console.log("execute front uniDAITrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontUniWBTC(amount, requiredEthAmount, [
                  token1address,
                  wbtcAddress,
                  token2address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backUniWBTC(requiredEthAmount, [
                  token2address,
                  wbtcAddress,
                  token1address,
                ])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const sushiDAITrade = () => {
            if (mode === 1) {
              console.log("execute front uniDAITrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontSushiDAI(amount, requiredEthAmount, [
                  token1address,
                  daiAddress,
                  token2address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backSushiDAI(requiredEthAmount, [
                  token2address,
                  daiAddress,
                  token1address,
                ])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const sushiUSDCTrade = () => {
            if (mode === 1) {
              console.log("execute front sushiUSDCTrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontSushiUSDC(amount, requiredEthAmount, [
                  token1address,
                  usdcAddress,
                  token2address,
                ])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backSushiUSDC(requiredEthAmount, [
                  token2address,
                  usdcAddress,
                  token1address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const sushiUSDTTrade = () => {
            if (mode === 1) {
              console.log("execute front sushiUSDtTrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontSushiUSDT(amount, requiredEthAmount, [
                  token1address,
                  usdtAddress,
                  token2address,
                ])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backSushiUSDT(requiredEthAmount, [
                  token2address,
                  usdtAddress,
                  token1address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const sushiWBTCTrade = () => {
            if (mode === 1) {
              console.log("execute front sushiWBTCTrade");
              console.log(
                "using " + amount + " requiring " + requiredEthAmount
              );
              return Kontrakt.methods
                .frontSushiWBTC(amount, requiredEthAmount, [
                  token1address,
                  wbtcAddress,
                  token2address,
                ])
                .send({
                  from: BSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: FSgasPrice,
                  value: 0,
                });
            } else {
              return Kontrakt1.methods
                .backSushiWBTC(requiredEthAmount, [
                  token2address,
                  wbtcAddress,
                  token1address,
                ])
                .send({
                  from: FSwallet[0].address,
                  gas: BigNumber(300000),
                  gasPrice: BSgasPrice,
                  value: 0,
                });
            }
          };

          const uniAmount = uniContract.methods
            .getAmountsOut(
              otherTokenAmount,
              mode === 1
                ? [token1address, token2address]
                : [token2address, token1address]
            )
            .call();
          const sushiAmount = sushiContract.methods
            .getAmountsOut(
              otherTokenAmount,
              mode === 1
                ? [token1address, token2address]
                : [token2address, token1address]
            )
            .call();

          const balancerAmount2 = balancerContract.methods
            .viewSplitExactIn(
              mode === 1 ? token1address : token2address,
              mode === 1 ? token2address : token1address,
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(150000))
                : otherTokenAmount,
              "2"
            )
            .call();
          const balancerAmount3 = balancerContract.methods
            .viewSplitExactIn(
              mode === 1 ? token1address : token2address,
              mode === 1 ? token2address : token1address,
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(250000))
                : otherTokenAmount,
              "3"
            )
            .call();
          const balancerAmount4 = balancerContract.methods
            .viewSplitExactIn(
              mode === 1 ? token1address : token2address,
              mode === 1 ? token2address : token1address,
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(350000))
                : otherTokenAmount,
              "4"
            )
            .call();
          const balancerAmount5 = balancerContract.methods
            .viewSplitExactIn(
              mode === 1 ? token1address : token2address,
              mode === 1 ? token2address : token1address,
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(450000))
                : otherTokenAmount,
              "5"
            )
            .call();
          const uniAmountDAI = uniContract.methods
            .getAmountsOut(
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(150000))
                : otherTokenAmount,
              [
                mode === 1 ? token1address : token2address,
                daiAddress,
                mode === 1 ? token2address : token1address,
              ]
            )
            .call();
          const uniAmountUSDC = uniContract.methods
            .getAmountsOut(
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(150000))
                : otherTokenAmount,
              [
                mode === 1 ? token1address : token2address,
                usdcAddress,
                mode === 1 ? token2address : token1address,
              ]
            )
            .call();
          const uniAmountUSDT = uniContract.methods
            .getAmountsOut(
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(150000))
                : otherTokenAmount,
              [
                mode === 1 ? token1address : token2address,
                usdtAddress,
                mode === 1 ? token2address : token1address,
              ]
            )
            .call();
          const uniAmountWBTC = uniContract.methods
            .getAmountsOut(
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(150000))
                : otherTokenAmount,
              [
                mode === 1 ? token1address : token2address,
                wbtcAddress,
                mode === 1 ? token2address : token1address,
              ]
            )
            .call();

          const sushiAmountDAI = sushiContract.methods
            .getAmountsOut(
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(150000))
                : otherTokenAmount,
              [
                mode === 1 ? token1address : token2address,
                daiAddress,
                mode === 1 ? token2address : token1address,
              ]
            )
            .call();
          const sushiAmountUSDC = sushiContract.methods
            .getAmountsOut(
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(150000))
                : otherTokenAmount,
              [
                mode === 1 ? token1address : token2address,
                usdcAddress,
                mode === 1 ? token2address : token1address,
              ]
            )
            .call();

          const sushiAmountUSDT = sushiContract.methods
            .getAmountsOut(
              mode === 1
                ? otherTokenAmount.minus(FSgasPrice.times(150000))
                : otherTokenAmount,
              [
                mode === 1 ? token1address : token2address,
                usdtAddress,
                mode === 1 ? token2address : token1address,
              ]
            )
            .call();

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

            //PRICE MODIFIER TO accomodate higher gas prices on multiswap trades
            if (mode === 2) {
              returnValues[2] = returnValues[2].minus(BSgasPrice.times(150000));
              returnValues[3] = returnValues[3].minus(BSgasPrice.times(250000));
              returnValues[4] = returnValues[4].minus(BSgasPrice.times(350000));
              returnValues[5] = returnValues[5].minus(BSgasPrice.times(450000));
              returnValues[6] = returnValues[6].minus(BSgasPrice.times(150000));
              returnValues[7] = returnValues[7].minus(BSgasPrice.times(150000));
              returnValues[8] = returnValues[8].minus(BSgasPrice.times(150000));
              returnValues[9] = returnValues[9].minus(BSgasPrice.times(150000));
              returnValues[10] = returnValues[10].minus(
                BSgasPrice.times(150000)
              );
              returnValues[11] = returnValues[11].minus(
                BSgasPrice.times(150000)
              );
              returnValues[12] = returnValues[12].minus(
                BSgasPrice.times(150000)
              );
            }

            //PRICE MODIFIER TO  preffer FR on other then DEX where trader is, -2% penalty to price from the same DEX
            if (mode === 1) {
              if (tradeInFrom === "uni") {
                returnValues[0] = returnValues[0]
                  .times(BigNumber(0.98))
                  .decimalPlaces(0);
                returnValues[6] = returnValues[6]
                  .times(BigNumber(0.98))
                  .decimalPlaces(0);
                returnValues[7] = returnValues[7]
                  .times(BigNumber(0.98))
                  .decimalPlaces(0);
                returnValues[8] = returnValues[8]
                  .times(BigNumber(0.98))
                  .decimalPlaces(0);
                returnValues[9] = returnValues[9]
                  .times(BigNumber(0.98))
                  .decimalPlaces(0);
              }
              if (tradeInFrom === "sushi") {
                returnValues[2] = returnValues[2]
                  .times(BigNumber(0.98))
                  .decimalPlaces(0);
                returnValues[10] = returnValues[10]
                  .times(BigNumber(0.98))
                  .decimalPlaces(0);
                returnValues[11] = returnValues[11]
                  .times(BigNumber(0.98))
                  .decimalPlaces(0);
                returnValues[12] = returnValues[12]
                  .times(BigNumber(0.98))
                  .decimalPlaces(0);
              }
            }

            //PRICE MODIFIER TO preffer immediate BS try to same DEX as trade originated from
            if (mode === 2 && maxTries === 0) {
              if (tradeInFrom === "uni") {
                returnValues[0] = returnValues[0].times(BigNumber(100));
                returnValues[6] = returnValues[6].times(BigNumber(100));
                returnValues[7] = returnValues[7].times(BigNumber(100));
                returnValues[8] = returnValues[8].times(BigNumber(100));
                returnValues[9] = returnValues[9].times(BigNumber(100));
              }
              if (tradeInFrom === "sushi") {
                returnValues[2] = returnValues[2].times(BigNumber(100));
                returnValues[10] = returnValues[10].times(BigNumber(100));
                returnValues[11] = returnValues[11].times(BigNumber(100));
                returnValues[12] = returnValues[12].times(BigNumber(100));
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

            console.log(tries + " " + string);

            switch (largestIndex) {
              case 0:
                chosenTrade = uniTrade;
                setFsGassUsed(BigNumber(100000));
                break;
              case 1:
                chosenTrade = sushiTrade;
                setFsGassUsed(BigNumber(100000));
                break;
              case 2:
                chosenTrade = balancer2Trade;
                setFsGassUsed(BigNumber(200000));
                break;
              case 3:
                chosenTrade = balancer3Trade;
                setFsGassUsed(BigNumber(300000));
                break;
              case 4:
                chosenTrade = balancer4Trade;
                setFsGassUsed(BigNumber(400000));
                break;
              case 5:
                chosenTrade = balancer5Trade;
                setFsGassUsed(BigNumber(500000));
                break;
              case 6:
                chosenTrade = uniDAITrade;
                setFsGassUsed(BigNumber(150000));
                break;
              case 7:
                chosenTrade = uniUSDCTrade;
                setFsGassUsed(BigNumber(150000));
                break;
              case 8:
                chosenTrade = uniUSDTTrade;
                setFsGassUsed(BigNumber(150000));
                break;
              case 9:
                chosenTrade = uniWBTCTrade;
                setFsGassUsed(BigNumber(150000));
                break;
              case 10:
                chosenTrade = sushiDAITrade;
                setFsGassUsed(BigNumber(150000));
                break;
              case 11:
                chosenTrade = sushiUSDCTrade;
                setFsGassUsed(BigNumber(150000));
                break;
              case 12:
                chosenTrade = sushiUSDTTrade;
                setFsGassUsed(BigNumber(150000));
                break;
              // case 13:
              //   chosenTrade = sushiWBTCTrade(mode);
              //   break;
              default:
            }

            if (maxTries === 0) {
              if (mode === 1) {
                //fast FS
                console.log("FAST FS");
                console.log(
                  "CHCEME DOSTAT " + requiredEthAmount + " OTHERTOKENOV"
                );
                chosenTrade()
                  .once("transactionHash", function (hash) {
                    const spotDate = new Date();
                    const spotTime =
                      spotDate.getHours() +
                      ":" +
                      spotDate.getMinutes() +
                      ":" +
                      spotDate.getSeconds() +
                      ":" +
                      spotDate.getMilliseconds();
                    console.log(spotTime + " MAME HASH FAST FR " + hash);
                  })
                  .once("receipt", async function (blocek) {
                    const spotDate = new Date();
                    const spotTime =
                      spotDate.getHours() +
                      ":" +
                      spotDate.getMinutes() +
                      ":" +
                      spotDate.getSeconds() +
                      ":" +
                      spotDate.getMilliseconds();
                    console.log(spotTime + " MAME Blocek FAST FR ");
                    setInFs(0);
                    setTokenTracked(
                      "x0123456789xxxGlebJeSuperKralovicNajstatocnejsi"
                    );
                    setPoolTracked(
                      "x0123456789xxxGlebJeSuperKralovicNajstatocnejsi"
                    );
                    if (situation === 2) {
                      console.log("FS prebehol, hladame pomaly BS");
                      //treba stanovit nove requiredEthAmount, kedze povodne bolo nastavene vlastne minAmountOut na frontswap
                      //eth used ,kt je final amount  + profit prichadzajuce z app.js - to co ocakavame, davame do expected eth amount
                      console.log("CHCEME DOSTAT " + ethUsed + " ETH s5");

                      await multiRetry(
                        tradeInFrom,
                        1,
                        2,
                        amount,
                        Kontrakt,
                        Kontrakt1,
                        FSwallet,
                        BSwallet,
                        token1address,
                        token2address,
                        ethUsed,
                        FSgasPrice,
                        BSgasPrice,
                        ethUsed,
                        1200
                      );
                    } else {
                      setTimeout(async function () {
                        await tokenContract.methods
                          .balanceOf(KONTRAKTADRESA)
                          .call()
                          .then(async (otherTokenAmountAfterFailedBS) => {
                            if (otherTokenAmountAfterFailedBS > 0) {
                              console.log("FS prebehol, hladame pomaly BS");

                              //minBS je amount kt chceme, z app.js tu ide eth used = finalAmount+gass + nejaky min profit
                              const minBS = ethUsed.plus(
                                BigNumber(20000000000000000)
                              );

                              console.log("CHCEME DOSTAT " + minBS + " ETH s5");
                              await multiRetry(
                                tradeInFrom,
                                1,
                                2,
                                amount,
                                Kontrakt,
                                Kontrakt1,
                                FSwallet,
                                BSwallet,
                                token1address,
                                token2address,
                                ethUsed,
                                FSgasPrice,
                                BSgasPrice,
                                ethUsed,
                                1200
                              );
                            } else {
                              console.log("FS nezbehol, nejdeme pomaly BS");
                              setIntrade(0);
                            }
                          });
                      }, 1000);
                    }
                  })
                  .on("error", async function (error) {
                    if (
                      error.toString().toLowerCase().includes("was not mined")
                    ) {
                    } else {
                      console.log("Nepresiel FS, nejdeme ani pomaly BS");

                      setInFs(0);
                      setTokenTracked(
                        "x0123456789xxxGlebJeSuperKralovicNajstatocnejsi"
                      );
                      setPoolTracked(
                        "x0123456789xxxGlebJeSuperKralovicNajstatocnejsi"
                      );
                      setIntrade(0);
                      console.log(error);
                    }
                  });
              } else {
                //fast BS
                console.log("FAST BS");
                //requiredEthAmount kt je final amount  + profit prichadzajuce z app.js
                console.log("CHCEME DOSTAT " + requiredEthAmount + " ETH s5");
                chosenTrade()
                  .once("transactionHash", function (hash) {
                    console.log("MAME HASH FAST BS " + hash);
                  })
                  .once("receipt", async function (blocek) {
                    console.log("MAME Blocek FAST BS ");
                    setIntrade(0);
                  })
                  .once("error", async function (error) {
                    console.log("Nepresiel FAST BS");
                    console.log(error);
                  });
              }
            } else {
              //pomaly BS
              // console.log("POMALY BS");
              // console.log("CHCEME DOSTAT " + requiredEthAmount + " ETH s5");
              if (returnValues[largestIndex].isGreaterThan(requiredEthAmount)) {
                console.log(
                  "odpredavam za " +
                    returnValues[largestIndex] +
                    "bo dobra cena"
                );
                chosenTrade()
                  .once("transactionHash", function (hash) {
                    console.log("MAME HASH POMALY BS " + hash);
                  })
                  .once("receipt", function (blocek) {
                    console.log("MAME BLOCEK POMALY BS ");
                    setIntrade(0);
                    wethContract.methods
                      .balanceOf(KONTRAKTADRESA)
                      .call()
                      .then((wethOnContract) => {
                        setEthStatus(BigNumber(wethOnContract));
                      });
                  })
                  .once("error", async function (hash) {
                    console.log("POMALY BS nevysiel, skusam zas");
                    //****************************** */
                    //****************************** */
                    //****************************** */
                    //****************************** */
                    setTimeout(function () {
                      resell(
                        otherTokenAmount,
                        requiredEthAmount,
                        token2address
                      );

                      tries = tries - 1;
                    }, 2000);
                  });
              } else {
                //neni dobra cena, idu dalsie tries
                if (tries < maxTries) {
                  setTimeout(function () {
                    if (tries > 100) {
                      resell(
                        otherTokenAmount,
                        BigNumber(fsEthUsed).plus(BigNumber(20000000000000000)),
                        token2address
                      );
                    } else {
                      resell(
                        otherTokenAmount,
                        requiredEthAmount,
                        token2address
                      );
                    }

                    tries = tries + 1;
                  }, 2000);
                } else {
                  //tries dosli, odpredavame , pouzivame FAST BS
                  console.log("tries dosli, odpredavame ");
                  //required eth amount je returnValues[largestIndex] - slip
                  //eth used sa pouziva v fast BS, kt ked nahodou neprejde, pripocitava sa min profit, preto ho tu musim odpocitat
                  const minBSLast = returnValues[largestIndex]
                    .times(BigNumber(0.98))
                    .decimalPlaces(0);
                  console.log("CHCEME DOSTAT " + minBSLast + " ETH s5");

                  multiRetry(
                    "uni",
                    1,
                    2,
                    amount, //nepodstatne nepouziva sa pri pomalom BS
                    Kontrakt,
                    Kontrakt1,
                    mainWallet,
                    bsWallet,
                    token1address,
                    token2address,
                    minBSLast, //kolko ETH chceme s5 z pomaleho BS
                    FSgasPrice,
                    BSgasPrice,
                    ethUsed, ////nepodstatne nepouziva sa pri pomalom BS
                    1
                  );
                }
              }
            }

            // if (
            //   returnValues[largestIndex].isGreaterThan(requiredEthAmount) &&
            //   maxTries > 0
            // ) {
            //   console.log(
            //     "odpredavam za " + returnValues[largestIndex] + "bo dobra cena"
            //   );

            //   chosenTrade()
            //     .once("transactionHash", function (hash) {
            //       console.log("MAME resell HASH BS " + hash);
            //     })
            //     .once("receipt", function (blocek) {
            //       console.log("MAME resell BLOCEK BS ");
            //       setIntrade(0);
            //       wethContract.methods
            //         .balanceOf(KONTRAKTADRESA)
            //         .call()
            //         .then((wethOnContract) => {
            //           setEthStatus(BigNumber(wethOnContract));
            //         });
            //     })
            //     .on("error", function (hash) {
            //       console.log("resell nevysiel, skusam zas");
            //       setTimeout(function () {
            //         resell(otherTokenAmount, requiredEthAmount, token2address);
            //         tries = tries - 1;
            //       }, 2000);
            //     });
            // } else {
            //   if (tries < maxTries) {
            //     //idu tries
            //     setTimeout(function () {
            //       resell(otherTokenAmount, requiredEthAmount, token2address);
            //       tries = tries + 1;
            //     }, 2000);
            //   } else {
            //     //tries dosli, alebo to bol tries = 0, tj chceme tx uskutocnit hned(frontswap v oboch pripadoch / backswap v 1block situacii), takze odpredavame teraz hned

            //     console.log(
            //       "odpredavam za " +
            //         returnValues[largestIndex] +
            //         " bo konec retries / frontswap"
            //     );

            //     chosenTrade()
            //       .once("transactionHash", function (hash) {
            //         console.log(
            //           "MAME  HASH FR / posledny aftertries resell " + hash
            //         );
            //       })
            //       .once("receipt", async function (blocek) {
            //         if (situation === 2) {
            //           //situacia 2, znamena ze sme v medzi situacii, tj chceme aby sa riesili retries a hladala dobra backswap cena, puste sa cela funkcia s mode 2 = backswap
            //           console.log("FS prebehol, hladame pomaly BS");

            //           //treba stanovit nove requiredEthAmount, kedze povodne bolo nastavene vlastne minAmountOut na frontswap
            //           const minBack = BigNumber(ethUsed).plus(
            //             BigNumber(10000000000000000)
            //           );

            //           await multiRetry(
            //             tradeInFrom,
            //             1,
            //             2,
            //             amount,
            //             Kontrakt,
            //             Kontrakt1,
            //             FSwallet,
            //             BSwallet,
            //             token1address,
            //             token2address,
            //             minBack,
            //             FSgasPrice,
            //             BSgasPrice,
            //             ethUsed,
            //             300
            //           );
            //         } else {
            //           //situacia 1, dostali sme blocek z FR / BS 1 block

            //           if (mode === 2) {
            //             console.log("mame blocek BS");
            //             console.log(blocek);
            //             //iba ak mame blocek z BS, uzatvarame intrade
            //             setIntrade(0);
            //             wethContract.methods
            //               .balanceOf(KONTRAKTADRESA)
            //               .call()
            //               .then((wethOnContract) => {
            //                 setEthStatus(BigNumber(wethOnContract));
            //               });
            //           } else {
            //             console.log("mame blocek FR !!!!!!!!!");
            //           }
            //         }
            //       })
            //       .on("error", async function (hash) {
            //         // 1- mame error z FS - koncime, cakame dalsiu prilezitost
            //         // 2- mame error z BS v block1 situacii - ideme do resell
            //         // 3- mame error v last sell po retries, treba skusit este raz cely resell

            //         if (mode === 1) {
            //           // 1- mame error z FS - koncime, cakame dalsiu prilezitost
            //           console.log("FR nevysiel, cakame na dalsiu prilezitost");
            //           setIntrade(0);
            //         } else {
            //           // mode here is 2 - takze ide o BS
            //           // 2- mame error z BS v block1 situacii, nepodarilo sa  - ideme do resell cyklu, hladame pomaly BS
            //           // 3- mame error v last sell po retries, treba skusit este raz cely resell

            //           if (maxTries === 0) {
            //             // 2- mame error z BS v block1 situacii - ideme do resell cyklu
            //             await multiRetry(
            //               tradeInFrom,
            //               1,
            //               2,
            //               amount,
            //               Kontrakt,
            //               Kontrakt1,
            //               FSwallet,
            //               BSwallet,
            //               token1address,
            //               token2address,
            //               requiredEthAmount,
            //               FSgasPrice,
            //               BSgasPrice,
            //               ethUsed,
            //               200
            //             );
            //           } else {
            //             // 3- mame error v last sell po retries, treba skusit este raz cely resell, ale uz s inym min amount out/required ethAmount - aktualnou cenou
            //             console.log("Final sell  nevysiel");
            //             setTimeout(function () {
            //               resell(
            //                 otherTokenAmount,
            //                 returnValues[largestIndex].times(
            //                   BigNumber(0.99).decimalPlaces(0)
            //                 ),
            //                 token2address
            //               );
            //               tries = tries - 1;
            //             }, 2000);
            //           }
            //         }
            //       });
            //   }
            // }
          });
        };

        resell(otherTokenAmount, requiredEthAmount, token2address);
      } else {
        console.log("nepresiel ani FR");
      }
    });
};

// situacia 2
//  multiRetry(
//   "uni",
//   2,
//   1,
//   BigNumber(50000000000000000),
//   Kontrakt,
//   Kontrakt1,
//   mainWallet,
//   bsWallet,
//   token1address,
//   token2address,
//   BigNumber(300000000000000000),
//   BigNumber(80000000000),
//   BigNumber(80000000000),
//   BigNumber(60000000000000000),
//   0
// );

//POMALY BS
// multiRetry(
//   "uni",
//   1,
//   2,
//   BigNumber(100000000000000000), //nepodstatne nepouziva sa pri pomalom BS
//   Kontrakt,
//   Kontrakt1,
//   mainWallet,
//   bsWallet,
//   token1address,
//   token2address,
//   BigNumber(2180000000000000000), //kolko ETH chceme s5 z pomaleho BS
//   BigNumber(80000000000),
//   BigNumber(80000000000),
//   BigNumber(100000000000000000), ////nepodstatne nepouziva sa pri pomalom BS
//   5000
// );

// multiRetry(
//   "uni",
//   1,
//   1,
//   BigNumber(100000000000000000),
//   Kontrakt,
//   Kontrakt1,
//   mainWallet,
//   bsWallet,
//   token1address,
//   token2address,
//   BigNumber(600000000000000000),
//   BigNumber(120000000000),
//   BigNumber(80000000000),
//   BigNumber(110000000000000000),
//   0
// );
// multiRetry(
//   "uni",
//   1,
//   2,
//   BigNumber(100000000000000000),
//   Kontrakt,
//   Kontrakt1,
//   mainWallet,
//   bsWallet,
//   token1address,
//   token2address,
//   BigNumber(110000000000000000),
//   BigNumber(80000000000),
//   BigNumber(80000000000),
//   BigNumber(100000000000000000), ////nepodstatne nepouziva sa pri pomalom BS
//   0
// );
