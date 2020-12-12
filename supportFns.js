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

import SushiFactoryABI from "./sushiFactoryAbi.js";
import SushiRouterABI from "./sushiRouterABI.js";

import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";

var web3 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

var web3Test = new Web3(
  "https://ropsten.infura.io/v3/4f953b391a9d45f3b47321b892c1aea6"
);

const factoryContractU = new web3.eth.Contract(
  UniswapFactoryABI, // import the contracts's ABI and use it here
  "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f"
);
const routerContractU = new web3.eth.Contract(
  UniswapRouterABI,
  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
);

const factoryContractS = new web3.eth.Contract(
  SushiFactoryABI, // import the contracts's ABI and use it here
  "0xC0AEe478e3658e2610c5F7A4A2E1777cE9e4f2Ac"
);
const routerContractS = new web3.eth.Contract(
  SushiRouterABI,
  "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F"
);

export const resell = (otherTokenAmount, requiredEthAmount, token2address, Kontrakt,gas,gasPrice) => {
  var reserve1 = 0;
  var reserve2 = 0;
  var intrade = 1
    const tokenPairContract_to = new web3.eth.Contract(
      UniswapTokenPairABI, // import the contracts's ABI and use it here
      token2address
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

            const amountoutResell = amountOut(
              otherTokenAmount,
              reserve2,
              reserve1,
              1
            );
            console.log(requiredEthAmount + " " + amountoutResell);

            if (
              BigNumber(amountoutResell).isGreaterThan(
                BigNumber(requiredEthAmount)
              )
            ) {
              Kontrakt.methods
                .back(
                  requiredEthAmount,
                  [token2address, token1address],
                  BigNumber(actualTime).plus(BigNumber(18)),
                  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                  BigNumber(9234567891234567891234567)
                )
                .send({
                  from: bsWallet[0].address,
                  gas: gas.times(BigNumber(2)),
                  //  gasPrice: gasPrice.minus(BigNumber(1000000000)),
                  gasPrice: gasPrice.times(BigNumber(1)),
                  value: 0,
                })
                .on("transactionHash", function (hash) {
                  console.log("MAME HASH BS" + hash);
                  
                })
                .once("receipt", function (blocek) {
                  console.log("MAME BLOCEK BS " + blocek);
                  intrade = 0;
                })
                .on("error", function (hash) {
                  setTimeout(resell, 2000);
                });
            } else {
              setTimeout(resell, 2000);
            }
          });
      });
  return intrade
};

export const getReserves = async (mode, token1address, token2address) => {
  var reserve1_from = "";
  var reserve2_from = "";
  var reserve1_to = "";
  var reserve2_to = "";

  var pairAddress_from = "";
  var pairAddress_to = "";

  var factoryContract_from = "";
  var factoryContract_to = "";

  if (mode === 1) {
    factoryContract_from = factoryContractS;
    factoryContract_to = factoryContractU;
  } else if (mode === 2) {
    factoryContract_from = factoryContractU;
    factoryContract_to = factoryContractS;
  }

  await factoryContract_from.methods
    .getPair(token1address, token2address)
    .call()
    .then(function (result) {
      pairAddress_from = result;
    });

  await factoryContract_to.methods
    .getPair(token1address, token2address)
    .call()
    .then(function (result) {
      pairAddress_to = result;
    });

  if (pairAddress_from !== "0x0000000000000000000000000000000000000000") {
    const tokenPairContract_from = new web3.eth.Contract(
      UniswapTokenPairABI, // import the contracts's ABI and use it here
      pairAddress_from
    );
    const tokenPairContract_to = new web3.eth.Contract(
      UniswapTokenPairABI, // import the contracts's ABI and use it here
      pairAddress_to
    );

    await tokenPairContract_from.methods
      .getReserves()
      .call()
      .then(async function (result) {
        await tokenPairContract_from.methods
          .token0()
          .call()
          .then(async function (result2) {
            if (token1address.toLowerCase() === result2.toLowerCase()) {
              reserve1_from = BigNumber(result._reserve0);
              reserve2_from = BigNumber(result._reserve1);
            } else {
              reserve1_from = BigNumber(result._reserve1);
              reserve2_from = BigNumber(result._reserve0);
            }
          });
      });

    await tokenPairContract_to.methods
      .getReserves()
      .call()
      .then(async function (result) {
        await tokenPairContract_to.methods
          .token0()
          .call()
          .then(async function (result2) {
            if (token1address.toLowerCase() === result2.toLowerCase()) {
              reserve1_to = BigNumber(result._reserve0);
              reserve2_to = BigNumber(result._reserve1);
            } else {
              reserve1_to = BigNumber(result._reserve1);
              reserve2_to = BigNumber(result._reserve0);
            }
          });
      });

    const reserves = {
      pairAddress_from: pairAddress_from,
      pairAddress_to: pairAddress_to,
      reserve1_from: reserve1_from,
      reserve2_from: reserve2_from,
      reserve1_to: reserve1_to,
      reserve2_to: reserve2_to,
    };
    //   console.log("");
    //   console.log("pairAddress_from " + pairAddress_from);
    //   console.log("pairAddress_to " + pairAddress_to);
    //   console.log("reserve1_from " + reserve1_from);
    //   console.log("reserve2_from " + reserve2_from);
    //   console.log("reserve1_to " + reserve1_to);
    //   console.log("reserve2_to " + reserve2_to);
    //   console.log("");

    return reserves;
  } else {
    const tokenPairContract_to = new web3.eth.Contract(
      UniswapTokenPairABI, // import the contracts's ABI and use it here
      pairAddress_to
    );
    await tokenPairContract_to.methods
      .getReserves()
      .call()
      .then(async function (result) {
        await tokenPairContract_to.methods
          .token0()
          .call()
          .then(async function (result2) {
            if (token1address.toLowerCase() === result2.toLowerCase()) {
              reserve1_to = BigNumber(result._reserve0);
              reserve2_to = BigNumber(result._reserve1);
            } else {
              reserve1_to = BigNumber(result._reserve1);
              reserve2_to = BigNumber(result._reserve0);
            }
          });
      });

    const reserves = {
      pairAddress_from: 0,
      pairAddress_to: pairAddress_to,
      reserve1_from: 0,
      reserve2_from: 0,
      reserve1_to: reserve1_to,
      reserve2_to: reserve2_to,
    };
    return reserves;
  }
};

export const amountOut = (amountIn, reserveIn, reserveOut, slip) => {
  const amountOut = BigNumber(amountIn)
    .times(BigNumber(997))
    .times(BigNumber(reserveOut))
    .div(
      BigNumber(reserveIn)
        .times(BigNumber(1000))
        .plus(BigNumber(amountIn).times(BigNumber(997)))
    );

  const amountOut_withSlip = amountOut
    .times(BigNumber(100).minus(BigNumber(slip)))
    .div(BigNumber(100))
    .decimalPlaces(0);
  return BigNumber(amountOut_withSlip);
};

export const switchValue = (
  frVa,
  reserve1_fro,
  reserve2_fro,
  reserve1_t,
  reserve2_t,
  ga
) => {
  const frVal = BigNumber(frVa);
  const reserve1_from = BigNumber(reserve1_fro);
  const reserve2_from = BigNumber(reserve2_fro);
  const reserve1_to = BigNumber(reserve1_t);
  const reserve2_to = BigNumber(reserve2_t);
  const gas = BigNumber(ga);

  const amountOutFrontRun = amountOut(frVal, reserve1_to, reserve2_to, 0);
  const reserve1_afterFR = reserve1_to.plus(BigNumber(frVal));
  const reserve2_afterFR = reserve2_to.minus(BigNumber(amountOutFrontRun));

  const minusB = BigNumber(-1000000)
    .times(reserve1_from)
    .times(reserve2_afterFR)
    .plus(BigNumber(-997000).times(gas).times(reserve2_afterFR))
    .plus(BigNumber(-994009).times(gas).times(reserve2_from))
    .plus(
      BigNumber(+994009)
        .times(reserve2_from)
        .times(reserve1_afterFR)
    );

  const D = BigNumber(994009000000)
    .times(gas)
    .times(gas)
    .times(reserve2_afterFR)
    .times(reserve2_afterFR)
    .plus(
      BigNumber(+1000000000000)
        .times(reserve1_from)
        .times(reserve1_from)
        .times(reserve2_afterFR)
        .times(reserve2_afterFR)
    )
    .plus(
      BigNumber(-1994000000000)
        .times(gas)
        .times(reserve1_from)
        .times(reserve2_afterFR)
        .times(reserve2_afterFR)
    )
    .plus(
      BigNumber(+1982053946000)
        .times(gas)
        .times(gas)
        .times(reserve2_from)
        .times(reserve2_afterFR)
    )
    .plus(
      BigNumber(-1982053946000)
        .times(gas)
        .times(reserve2_from)
        .times(reserve2_afterFR)
        .times(reserve1_afterFR)
    )
    .plus(
      BigNumber(-1988018000000)
        .times(gas)
        .times(reserve2_from)
        .times(reserve1_from)
        .times(reserve2_afterFR)
    )
    .plus(
      BigNumber(-1988018000000)
        .times(reserve2_from)
        .times(reserve1_afterFR)
        .times(reserve1_from)
        .times(reserve2_afterFR)
    )
    .plus(
      BigNumber(+988053892081)
        .times(gas)
        .times(gas)
        .times(reserve2_from)
        .times(reserve2_from)
    )
    .plus(
      BigNumber(+988053892081)
        .times(reserve2_from)
        .times(reserve2_from)
        .times(reserve1_afterFR)
        .times(reserve1_afterFR)
    )
    .plus(
      BigNumber(-1976107784162)
        .times(gas)
        .times(reserve2_from)
        .times(reserve2_from)
        .times(reserve1_afterFR)
    );

  const SqrtD = D.sqrt();

  const AC_4 = BigNumber(2).times(
    BigNumber(997000)
      .times(reserve2_afterFR)
      .plus(BigNumber(994009).times(reserve2_from))
  );
  const switchValueTop = minusB.plus(SqrtD).div(AC_4);
  const switchValueMin = minusB.minus(SqrtD).div(AC_4);

  const max = switchValueTop
    .minus(switchValueMin)
    .div(BigNumber(100))
    .times(BigNumber(48))
    .plus(switchValueMin);

  // console.log("reserve1_afterFR " + reserve1_afterFR);
  // console.log("reserve2_afterFR " + reserve2_afterFR);

  // console.log("minusB " + minusB);
  // console.log("D " + D);
  // console.log("SqrtD " + SqrtD);
  // console.log("AC_4 " + AC_4);
  // console.log("switchValueTop " + switchValueTop);
  // console.log("switchValueMinus " + switchValueMin);
  // console.log("max " + max);

  return BigNumber(max).decimalPlaces(0);
};

export const expectedProfit = (
  amountIn_frontru,
  amountIn_trad,
  reserveI,
  reserveOu,
  slipFRn,
  slipBSn
) => {
  const amountIn_frontrun = BigNumber(amountIn_frontru);
  const amountIn_trade = BigNumber(amountIn_trad);
  const reserveIn = BigNumber(reserveI);
  const reserveOut = BigNumber(reserveOu);
  const slipFR = BigNumber(slipFRn);
  const slipBS = BigNumber(slipBSn);

  const amountOut_frontrun_num = amountIn_frontrun
    .times(BigNumber("997"))
    .times(reserveOut);
  const amountOut_frontrun_denom = reserveIn
    .times(BigNumber(1000))
    .plus(amountIn_frontrun.times(BigNumber(997)));
  const amountOut_frontrun = amountOut_frontrun_num.div(
    amountOut_frontrun_denom
  );

  const amountOut_frontrun_withSlip = amountOut_frontrun
    .times(BigNumber(100).minus(BigNumber(slipFR)))
    .div(BigNumber(100));

  const reserveIn_AF = reserveIn.plus(amountIn_frontrun);
  const reserveOut_AF = reserveOut.minus(amountOut_frontrun);

  const amountOut_trade_num = amountIn_trade
    .times(BigNumber("997"))
    .times(reserveOut_AF);
  const amountOut_trade_denom = reserveIn_AF
    .times(BigNumber(1000))
    .plus(amountIn_trade.times(BigNumber(997)));
  const amountOut_trade = amountOut_trade_num.div(amountOut_trade_denom);

  const reserveIn_AT = reserveIn_AF.plus(amountIn_trade);
  const reserveOut_AT = reserveOut_AF.minus(amountOut_trade);

  const amountOut_tradeBack_num = amountOut_frontrun_withSlip
    .times(BigNumber("997"))
    .times(reserveIn_AT);
  const amountOut_tradeBack_denom = reserveOut_AT
    .times(BigNumber(1000))
    .plus(amountOut_frontrun_withSlip.times(BigNumber(997)));
  const amountOut_tradeBack = amountOut_tradeBack_num.div(
    amountOut_tradeBack_denom
  );

  const amountOut_tradeBack_withSlip = amountOut_tradeBack
    .times(BigNumber(100).minus(BigNumber(slipBS)))
    .div(BigNumber(100));

  const expectedProfit = amountOut_tradeBack_withSlip
    .minus(amountIn_frontrun)
    .decimalPlaces(0);

  return BigNumber(expectedProfit);
};

export const switchProfit = (
  frVa,
  switchVa,
  reserve1_fro,
  reserve2_fro,
  reserve1_t,
  reserve2_t
) => {
  const frVal = BigNumber(frVa);
  const switchVal = BigNumber(switchVa);
  const reserve1_from = BigNumber(reserve1_fro);
  const reserve2_from = BigNumber(reserve2_fro);
  const reserve1_to = BigNumber(reserve1_t);
  const reserve2_to = BigNumber(reserve2_t);

  //   console.log("switchProfit " + frVal);
  //   console.log("switchProfit " + switchVal);
  //   console.log("switchProfit " + reserve1_from);
  //   console.log("switchProfit " + reserve2_from);
  //   console.log("switchProfit " + reserve1_to);
  //   console.log("switchProfit " + reserve2_to);

  const amountOutSwitch = amountOut(switchVal, reserve1_from, reserve2_from, 0);
  const amountOutFrontRun = amountOut(frVal, reserve1_to, reserve2_to, 0);
  const reserve1_afterFR = reserve1_to.plus(BigNumber(frVal));
  const reserve2_afterFR = reserve2_to.minus(BigNumber(amountOutFrontRun));
  const amountOut_backSwap = amountOut(
    amountOutSwitch,
    reserve2_afterFR,
    reserve1_afterFR,
    0
  );
  const profit = BigNumber(amountOut_backSwap).minus(
    switchVal.times(BigNumber(1.0009))
  );

  //   console.log("switchProfit amountOutSwitch " + amountOutSwitch);
  //   console.log("switchProfit amountOutFrontRun " + amountOutFrontRun);
  //   console.log("switchProfit reserve1_afterFR " + reserve1_afterFR);
  //   console.log("switchProfit reserve2_afterFR " + reserve2_afterFR);
  //   console.log("switchProfit amountOut_backSwap " + amountOut_backSwap);
  //   console.log("switchProfit profit " + profit);

  return profit;
};

export const max_frontRunAmount = (
  amountI,
  reserveI,
  reserveOu,
  minAmountOu
) => {
  const amountIn = BigNumber(amountI);
  const reserveIn = BigNumber(reserveI);
  const reserveOut = BigNumber(reserveOu);
  const minAmountOut = BigNumber(minAmountOu);

  const B = BigNumber(-994009)
    .times(amountIn)
    .times(minAmountOut)
    .minus(BigNumber(1997000).times(reserveIn).times(minAmountOut));
  const D1 = BigNumber(994009)
    .times(BigNumber(994009))
    .times(amountIn)
    .times(amountIn)
    .times(minAmountOut)
    .times(minAmountOut);
  const D2 = BigNumber(1997000)
    .times(BigNumber(1997000))
    .times(reserveIn)
    .times(reserveIn)
    .times(minAmountOut)
    .times(minAmountOut);
  const D3 = BigNumber(3988000000000)
    .times(reserveIn)
    .times(reserveIn)
    .times(minAmountOut)
    .times(minAmountOut);
  const D4 = BigNumber(5964054000)
    .times(amountIn)
    .times(reserveIn)
    .times(minAmountOut)
    .times(minAmountOut);
  const D5 = BigNumber(3976036000000)
    .times(reserveIn)
    .times(reserveOut)
    .times(amountIn)
    .times(minAmountOut);

  const D = D1.plus(D2).minus(D3).minus(D4).plus(D5);
  const SqrtD = D.sqrt();
  const AC_4 = BigNumber(1994000).times(BigNumber(minAmountOut));
  const maxFrontRunAmount = B.plus(SqrtD).div(AC_4);
  // const maxFrontRunAmount = (-B + Math.sqrt(D)) / AC_4;

  return BigNumber(maxFrontRunAmount);
};
