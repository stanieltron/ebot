// Require express and body-parser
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

import TradeHelperABI from "./swapcontract/trade_helper.abi.js";

import SushiFactoryABI from "./sushiFactoryAbi.js";
import SushiRouterABI from "./sushiRouterABI.js";

import ERC20ABI from "./ERC20ABI.js";
import BigNumber from "bignumber.js";

import LogAll from "./logAll.js";

const app = express();
const PORT = 3000;
app.use(bodyParser.json());

import { createRequire } from "module";
import sushiFactoryABI from "./sushiFactoryAbi.js";
import sushiRouterABI from "./sushiRouterABI.js";
const require = createRequire(import.meta.url);

const { exec } = require("child_process");

var web3 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

var web3Test = new Web3(
  "https://ropsten.infura.io/v3/4f953b391a9d45f3b47321b892c1aea6"
);

// for (let i = 11300827; i < 11301027; i++) {
//   web3.eth.getBlock(i).then((result) => {
//     web3.eth.getTransaction(result.transactions[0]).then((result2) => {
//       console.log("0 " + result2.gasPrice);
//     });
//     web3.eth.getTransaction(result.transactions[1]).then((result2) => {
//       console.log("1 " + result2.gasPrice);
//     });
//     web3.eth.getTransaction(result.transactions[1]).then((result2) => {
//       console.log("2 " + result2.gasPrice);
//     });
//     web3.eth.getTransaction(result.transactions[1]).then((result2) => {
//       console.log("3 " + result2.gasPrice);
//     });
//     web3.eth.getTransaction(result.transactions[1]).then((result2) => {
//       console.log("4 " + result2.gasPrice);
//     });
//     web3.eth.getTransaction(result.transactions[1]).then((result2) => {
//       console.log("5 " + result2.gasPrice);
//     });
//     web3.eth.getTransaction(result.transactions[1]).then((result2) => {
//       console.log("6 " + result2.gasPrice);
//     });
//     web3.eth.getTransaction(result.transactions[1]).then((result2) => {
//       console.log("7 " + result2.gasPrice);
//     });
//   });
// }

// wallet file password
let password = "bohatier";
let password2 = "zemepan";

//wallet creation, run once to create the wallet file

// web3.eth.accounts.wallet.create(1);
// let encryptedWallet = web3.eth.accounts.wallet.encrypt(password);
// fs.writeFile(
//   "wallet.json",
//   JSON.stringify(encryptedWallet),
//   function (err, data) {
//     if (err) {
//       return console.log(err);
//     }
//      console.log(JSON.stringify(encryptedWallet));
//   }
// );

// wallet reading from file

let rawdata = fs.readFileSync("wallet.json");
let keystoreArray = JSON.parse(rawdata);
//console.log(keystoreArray);
let mainWallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password);

rawdata = fs.readFileSync("walletbs.json");
keystoreArray = JSON.parse(rawdata);
let bsWallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password2);

/////////////////////

var approvedList = {};
lineReader.eachLine("approvals.txt", function (line) {
  approvedList[line] = "1";
});

let allowedTokens = JSON.parse(fs.readFileSync("tokens.json"));

const factoryContractU = new web3.eth.Contract(
  UniswapFactoryABI, // import the contracts's ABI and use it here
  "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f"
);
const routerContractU = new web3.eth.Contract(
  UniswapRouterABI,
  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
);

const factoryContractS = new web3.eth.Contract(
  sushiFactoryABI, // import the contracts's ABI and use it here
  "0xC0AEe478e3658e2610c5F7A4A2E1777cE9e4f2Ac"
);
const routerContractS = new web3.eth.Contract(
  sushiRouterABI,
  "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F"
);

const KONTRAKTADRESA = "0x9346989Fe321c0bbD1e17E0176ac51e9CFcea700";

const tradeHelperContract = new web3.eth.Contract(
  TradeHelperABI,
  KONTRAKTADRESA
);

async function test(mode) {
  var reserve1_from = "";
  var reserve2_from = "";
  var reserve1_to = "";
  var reserve2_to = "";

  var pairAddress_from = "";
  var pairAddress_to = "";

  var factoryContract_from = "";
  var factoryContract_to = "";

  if (mode === 1) {
    factoryContract_from = factoryContractU;
    factoryContract_to = factoryContractS;
  } else if (mode === 2) {
    factoryContract_from = factoryContractS;
    factoryContract_to = factoryContractU;
  }

  await factoryContract_from.methods
    .getPair(
      "0x6B175474E89094C44Da98b954EedeAC495271d0F",
      "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2"
    )
    .call()
    .then(function (result) {
      pairAddress_from = result;
    });

  await factoryContract_to.methods
    .getPair(
      "0x6B175474E89094C44Da98b954EedeAC495271d0F",
      "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2"
    )
    .call()
    .then(function (result) {
      pairAddress_to = result;
    });

  console.log("f " + pairAddress_from);
  console.log("t " + pairAddress_to);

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
          if ("0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2" === result2) {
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
      await tokenPairContract_from.methods
        .token0()
        .call()
        .then(async function (result2) {
          if ("0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2" === result2) {
            reserve1_to = BigNumber(result._reserve0);
            reserve2_to = BigNumber(result._reserve1);
          } else {
            reserve1_to = BigNumber(result._reserve1);
            reserve2_to = BigNumber(result._reserve0);
          }
        });
    });
  console.log("f_eth " + reserve1_from);
  console.log("f_dai " + reserve2_from);
  console.log("t_eth " + reserve1_to);
  console.log("t_dai " + reserve2_to);

  const val = 10000000000000000000;

  const prof = switchProfit(
    val,
    val,
    reserve1_from,
    reserve2_from,
    reserve1_to,
    reserve2_to
  );

  console.log("prof " + prof);
}

function switchProfit(
  frVa,
  switchVa,
  reserve1_fro,
  reserve2_fro,
  reserve1_t,
  reserve2_t
) {
  const frVal = BigNumber(frVa);
  const switchVal = BigNumber(switchVa);
  const reserve1_from = BigNumber(reserve1_fro);
  const reserve2_from = BigNumber(reserve2_fro);
  const reserve1_to = BigNumber(reserve1_t);
  const reserve2_to = BigNumber(reserve2_t);

  console.log("switchProfit " + frVal);
  console.log("switchProfit " + switchVal);
  console.log("switchProfit " + reserve1_from);
  console.log("switchProfit " + reserve2_from);
  console.log("switchProfit " + reserve1_to);
  console.log("switchProfit " + reserve2_to);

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
  const profit = BigNumber(amountOut_backSwap).minus(switchVal);

  console.log("switchProfit amountOutSwitch " + amountOutSwitch);
  console.log("switchProfit amountOutFrontRun " + amountOutFrontRun);
  console.log("switchProfit reserve1_afterFR " + reserve1_afterFR);
  console.log("switchProfit reserve2_afterFR " + reserve2_afterFR);
  console.log("switchProfit amountOut_backSwap " + amountOut_backSwap);
  console.log("switchProfit profit " + profit);

  return profit;
}

const max_frontRunAmount = (amountI, reserveI, reserveOu, minAmountOu) => {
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

const expectedProfit = (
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

const switchValues = (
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

  return max.decimalPlaces(0)
};

const amountOut = (amountIn, reserveIn, reserveOut, slip) => {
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
  return amountOut_withSlip;
};

const getReserves = async (mode, token1address, token2address) => {
  var reserve1_from = "";
  var reserve2_from = "";
  var reserve1_to = "";
  var reserve2_to = "";

  var pairAddress_from = "";
  var pairAddress_to = "";

  var factoryContract_from = "";
  var factoryContract_to = "";

  if (mode === 1) {
    factoryContract_from = factoryContractU;
    factoryContract_to = factoryContractS;
  } else if (mode === 2) {
    factoryContract_from = factoryContractS;
    factoryContract_to = factoryContractU;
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

  console.log("f " + pairAddress_from);
  console.log("t " + pairAddress_to);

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
          console.log(token1address + " " + result2);
          if (token1address === result2) {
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
      await tokenPairContract_from.methods
        .token0()
        .call()
        .then(async function (result2) {
          console.log(token1address + " " + result2);
          if (token1address === result2) {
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
  // console.log("");
  // console.log("pairAddress_from " + pairAddress_from);
  // console.log("pairAddress_to " + pairAddress_to);
  // console.log("reserve1_from " + reserve1_from);
  // console.log("reserve2_from " + reserve2_from);
  // console.log("reserve1_to " + reserve1_to);
  // console.log("reserve2_to " + reserve2_to);
  // console.log("");

  return reserves;
};

// getReserves(
//   1,
//   "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
//   "0x6B175474E89094C44Da98b954EedeAC495271d0F"
// );
// test(1);
// console.log("");
// switchValues(10, 1000, 10000, 1000, 10000, 0.3);

// PENDING PHASE FILLED IN VARIABLES
const pendingData = {};
const pendingTXs = {};

const slipFR_expected = 0.25;
const slipFR_allowed = 0.25;
const slipBS_expected = 0.5;
const slipBS_allowed = 0.5;

const frontRunAmountMaxMultiplier = 0.9;
const frontRunAmountMinMultiplier = 0.4;

var intrade = 0;
var counter = 0;

var ethStatus = 0;

web3.eth.getBalance(mainWallet[0].address).then((res) => {
  ethStatus = res;
});

// var hovno = {};
// hovno["a"] = {
//   b: 1,
//   c: 2,
// };
// var g = "a";
// _.set(hovno, g + ".c", 1);

// if (hovno.a.c === 1) {
//   console.log("aano");
// }

app.post("/hook", async (req, res) => {
  const spotDate = new Date();
  const spotTime =
    spotDate.getHours() +
    ":" +
    spotDate.getMinutes() +
    ":" +
    spotDate.getSeconds() +
    ":" +
    spotDate.getMilliseconds();

  counter++;
  var reserve1_from = "";
  var reserve2_from = "";
  var reserve1_to = "";
  var reserve2_to = "";

  var pairAddress_from = "";
  var pairAddress_to = "";

  var factoryContract_from = "";
  var factoryContract_to = "";

  const token1address = req.body.contractCall.params.path[0];
  const token2address = req.body.contractCall.params.path[1];

  const tokenAllowed = allowedTokens.includes(token2address.toLowerCase())
  ? "YES"
  : "NO";

  var frontRunAmount_max = BigNumber(0);
  if (req.body.contractCall.params.amountOutMin) {
    frontRunAmount_max = max_frontRunAmount(
      amountIn,
      token1Amount,
      token2Amount,
      BigNumber(req.body.contractCall.params.amountOutMin)
    );
    frontRunAmount_max = frontRunAmount_max.decimalPlaces(0);
  }

  const deadLine = BigNumber(
    req.body.contractCall.params.deadline
  ).minus(BigNumber(5));

  const actualTime = BigNumber(
    new Date().getTime()
  ).dividedToIntegerBy(BigNumber(1000));

  const notExpired = actualTime.isLessThan(deadLine);



  if (req.body.status === "pending") {
    pendingData[req.body.hash] = {
      token1symbol: token1symbol,
      token2symbol: token2symbol,
      token1Amount_pending: token1Amount,
      token2Amount_pending: token2Amount,
      totalGas: totalGas,
      frontRunAmount_min: frontRunAmount_min,
      frontRunAmount_bottom: frontRunAmount_bottom,
      frontRunAmount_final: frontRunAmount_final,
      frontRunAmount_top: frontRunAmount_top,
      frontRunAmount_max: frontRunAmount_max,

      profitAfterGas_min: profitAfterGas_min,
      profitAfterGas_bottom: profitAfterGas_bottom,
      profitAfterGas_final: profitAfterGas_final,
      profitAfterGas_top: profitAfterGas_top,
      profitAfterGas_max: profitAfterGas_max,

      acceptable: 0,
    };
  }

  



              //console.log("");

              if (intrade === 0 && req.body.status === "pending") {
                console.log(
                  "--------------------------------------------------------------------------------------"
                );
                console.log(
                  counter +
                    " " +
                    spotTime +
                    " E: " +
                    BigNumber(req.body.value).div(
                      BigNumber(1000000000000000000)
                    ) +
                    " " +
                    req.body.status +
                    " " +
                    req.body.hash
                );

                console.log("eth na penazenke " + ethStatus);

                console.log("");

              }

              

              // SPOT VIABLE PENDING TRANSACTION
              // SPOT VIABLE PENDING TRANSACTION
              // SPOT VIABLE PENDING TRANSACTION

              if (
                intrade === 0 &&
                req.body.status === "pending" &&
                notExpired &&
                BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0)) &&
                BigNumber(profitAfterGas_max).isGreaterThan(BigNumber(0)) &&
                BigNumber(profitAfterGas_bottom).isGreaterThan(BigNumber(0)) &&
                BigNumber(profitAfterGas_final).isGreaterThan(BigNumber(0)) &&
                BigNumber(minAmountOutBuffer).isGreaterThan(BigNumber(0.8)) &&
                allowedTokens.includes(token2address.toLowerCase())
              ) {
                const startTime = new Date();
                intrade = 1;
                var reqbodyhash = req.body.hash;
                _.set(pendingData, reqbodyhash + ".acceptable", 1);
                console.log("");
                console.log("");

                web3.eth.getBlockNumber().then((blockNumber) => {
                  fs.appendFile(
                    "priceLog.csv",
                    startTime.getHours() +
                      ":" +
                      startTime.getMinutes() +
                      ":" +
                      startTime.getSeconds() +
                      ":" +
                      startTime.getMilliseconds() +
                      "," +
                      blockNumber +
                      "," +
                      token1Amount +
                      "," +
                      token2Amount +
                      "," +
                      token2address +
                      "," +
                      "Trade Start" +
                      "," +
                      req.body.hash +
                      "\r\n",
                    function (err) {
                      if (err) throw err;
                    }
                  );
                });

                function pricelog() {
                  if (intrade === 1) {
                    const time = new Date();

                    var r1 = 0;
                    var r2 = 0;

                    tokenPairContract.methods
                      .getReserves()
                      .call()
                      .then(async function (result) {
                        tokenPairContract.methods
                          .token0()
                          .call()
                          .then(async function (result2) {
                            if (
                              req.body.contractCall.params.path[0] === result2
                            ) {
                              r1 = BigNumber(result._reserve0);
                              r2 = BigNumber(result._reserve1);
                            } else {
                              r1 = BigNumber(result._reserve1);
                              r2 = BigNumber(result._reserve0);
                            }
                            web3.eth.getBlockNumber().then((blockNumber) => {
                              fs.appendFile(
                                "priceLog.csv",
                                time.getHours() +
                                  ":" +
                                  time.getMinutes() +
                                  ":" +
                                  time.getSeconds() +
                                  ":" +
                                  time.getMilliseconds() +
                                  "," +
                                  blockNumber +
                                  "," +
                                  r1 +
                                  "," +
                                  r2 +
                                  "," +
                                  token2address +
                                  "," +
                                  "\r\n",
                                function (err) {
                                  if (err) throw err;
                                }
                              );
                            });
                          });
                      });
                    setTimeout(pricelog, 1000);
                  }
                }

                pricelog();

                console.log(
                  startTime.getHours() +
                    ":" +
                    startTime.getMinutes() +
                    ":" +
                    startTime.getSeconds() +
                    ":" +
                    startTime.getMilliseconds() +
                    " TRADE START " +
                    " carujeme s " +
                    frontRunAmount_final +
                    " " +
                    BigNumber(frontRunAmount_final).div(
                      BigNumber(1000000000000000000)
                    ) +
                    " dufajme v " +
                    profitAfterGas_final +
                    " " +
                    BigNumber(profitAfterGas_final).div(
                      BigNumber(1000000000000000000)
                    )
                );

                console.log("");

                tradeHelperContract.methods
                  .dotrade(
                    minAmountOutFrontRun_final,
                    [token1address, token2address],
                    BigNumber(actualTime).plus(BigNumber(18)),
                    "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
                  )
                  .send({
                    from: mainWallet[0].address,
                    gas: BigNumber(req.body.gas).times(BigNumber(2)),
                    gasPrice: BigNumber(200000000000),
                    value: frontRunAmount_final,
                  })
                  .on("transactionHash", function (hash) {
                    console.log("");
                    console.log("");
                    const time = new Date();
                    console.log(
                      time.getHours() +
                        ":" +
                        time.getMinutes() +
                        ":" +
                        time.getSeconds() +
                        ":" +
                        time.getMilliseconds() +
                        " FR TX PENDING " +
                        hash
                    );
                    web3.eth.getBlockNumber().then((blockNumber) => {
                      fs.appendFile(
                        "priceLog.csv",
                        time.getHours() +
                          ":" +
                          time.getMinutes() +
                          ":" +
                          time.getSeconds() +
                          ":" +
                          time.getMilliseconds() +
                          "," +
                          blockNumber +
                          "," +
                          token1Amount +
                          "," +
                          token2Amount +
                          "," +
                          token2address +
                          "," +
                          " FR TX HASH" +
                          "," +
                          hash +
                          "\r\n",
                        function (err) {
                          if (err) throw err;
                        }
                      );
                    });
                    console.log("");
                    console.log("");
                  })
                  .once("receipt", function (receipt) {
                    frontRunConfirmed = true;

                    console.log("");
                    const time = new Date();
                    console.log(
                      time.getHours() +
                        ":" +
                        time.getMinutes() +
                        ":" +
                        time.getSeconds() +
                        ":" +
                        time.getMilliseconds() +
                        " FRONTRUN ONRECEIPT "
                    );
                    web3.eth.getBlockNumber().then((blockNumber) => {
                      fs.appendFile(
                        "priceLog.csv",
                        time.getHours() +
                          ":" +
                          time.getMinutes() +
                          ":" +
                          time.getSeconds() +
                          ":" +
                          time.getMilliseconds() +
                          "," +
                          blockNumber +
                          "," +
                          token1Amount +
                          "," +
                          token2Amount +
                          "," +
                          token2address +
                          "," +
                          "FRONTRUN ONRECEIPT" +
                          "," +
                          "\r\n",
                        function (err) {
                          if (err) throw err;
                        }
                      );
                    });
                    console.log("");
                  })
                  .on("error", function (error, receipt) {
                    intrade = 0;
                    const time = new Date();

                    console.log(error);
                    console.log(
                      time.getHours() +
                        ":" +
                        time.getMinutes() +
                        ":" +
                        time.getSeconds() +
                        ":" +
                        time.getMilliseconds() +
                        "FR FAILED, sereme na to, cakame na dalsiu"
                    );
                    web3.eth.getBlockNumber().then((blockNumber) => {
                      fs.appendFile(
                        "priceLog.csv",
                        time.getHours() +
                          ":" +
                          time.getMinutes() +
                          ":" +
                          time.getSeconds() +
                          ":" +
                          time.getMilliseconds() +
                          "," +
                          blockNumber +
                          "," +
                          token1Amount +
                          "," +
                          token2Amount +
                          "," +
                          token2address +
                          "," +
                          "FR FAILED" +
                          "\r\n",
                        function (err) {
                          if (err) throw err;
                        }
                      );
                    });
                  });

                ////////////
                /// Backswap
                ////////////
                //FIXME minAmountOutbackSwap is WRONG!!!
                //should we use profit_final?
                //TODO - use slip in amount out, no need to calculate minAmountOutbackSwap
                // function bsRetry() {
                //   const tokenContract = new web3.eth.Contract(
                //     ERC20ABI,
                //     token2address
                //   );

                //   tokenContract.methods
                //     .balanceOf(KONTRAKTADRESA)
                //     .call()
                //     .then((backSwapTokenAmount) => {
                //       if (
                //         BigNumber(backSwapTokenAmount).isGreaterThan(
                //           BigNumber(0)
                //         )
                //       ) {
                //         tokenPairContract.methods
                //           .getReserves()
                //           .call()
                //           .then(async function (result) {
                //             tokenPairContract.methods
                //               .token0()
                //               .call()
                //               .then(async function (result2) {
                //                 if (
                //                   req.body.contractCall.params.path[0] ===
                //                   result2
                //                 ) {
                //                   token1Amount = BigNumber(result._reserve0);
                //                   token2Amount = BigNumber(result._reserve1);
                //                 } else {
                //                   token1Amount = BigNumber(result._reserve1);
                //                   token2Amount = BigNumber(result._reserve0);
                //                 }

                //                 const retryMinAmountOutBS = amountOut(
                //                   backSwapTokenAmount,
                //                   token2Amount,
                //                   token1Amount,
                //                   0.5
                //                 );

                //                 tradeHelperContract.methods
                //                   .back(
                //                     retryMinAmountOutBS,
                //                     [token2address, token1address],
                //                     BigNumber(actualTime).plus(BigNumber(1000)),
                //                     "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                //                     BigNumber("1234567890123456789012345678")
                //                   )
                //                   .send({
                //                     from: bsWallet[0].address,
                //                     gas: BigNumber(req.body.gas).times(
                //                       BigNumber(4)
                //                     ),
                //                     gasPrice: BigNumber(
                //                       req.body.gasPrice
                //                     ).minus(BigNumber(2000000000)),
                //                     value: 0,
                //                   })
                //                   .on("transactionHash", function (hash) {
                //                     const time = new Date();
                //                     console.log(
                //                       time.getHours() +
                //                         ":" +
                //                         time.getMinutes() +
                //                         ":" +
                //                         time.getSeconds() +
                //                         ":" +
                //                         time.getMilliseconds() +
                //                         " BS TX PENDING " +
                //                         hash
                //                     );
                //                     web3.eth
                //                       .getBlockNumber()
                //                       .then((blockNumber) => {
                //                         fs.appendFile(
                //                           "priceLog.csv",
                //                           time.getHours() +
                //                             ":" +
                //                             time.getMinutes() +
                //                             ":" +
                //                             time.getSeconds() +
                //                             ":" +
                //                             time.getMilliseconds() +
                //                             "," +
                //                             blockNumber +
                //                             "," +
                //                             token1Amount +
                //                             "," +
                //                             token2Amount +
                //                             "," +
                //                             token2address +
                //                             "," +
                //                             "BS TX PENDING" +
                //                             "," +
                //                             hash +
                //                             "\r\n",
                //                           function (err) {
                //                             if (err) throw err;
                //                           }
                //                         );
                //                       });
                //                   })
                //                   .once("receipt", function (receipt) {
                //                     console.log("");
                //                     const time = new Date();
                //                     console.log(
                //                       time.getHours() +
                //                         ":" +
                //                         time.getMinutes() +
                //                         ":" +
                //                         time.getSeconds() +
                //                         ":" +
                //                         time.getMilliseconds() +
                //                         " BS ON RECEIPT "
                //                     );
                //                     web3.eth
                //                       .getBlockNumber()
                //                       .then((blockNumber) => {
                //                         fs.appendFile(
                //                           "priceLog.csv",
                //                           time.getHours() +
                //                             ":" +
                //                             time.getMinutes() +
                //                             ":" +
                //                             time.getSeconds() +
                //                             ":" +
                //                             time.getMilliseconds() +
                //                             "," +
                //                             blockNumber +
                //                             "," +
                //                             token1Amount +
                //                             "," +
                //                             token2Amount +
                //                             "," +
                //                             token2address +
                //                             "," +
                //                             "BS ON RECEIPT" +
                //                             "\r\n",
                //                           function (err) {
                //                             if (err) throw err;
                //                           }
                //                         );
                //                       });

                //                     intrade = 0;
                //                     web3.eth
                //                       .getBalance(mainWallet[0].address)
                //                       .then((res) => {
                //                         console.log(
                //                           "prev " + ethStatus + " new " + res
                //                         );
                //                         const prof = res - ethStatus;

                //                         console.log("loove? " + prof);
                //                         if (prof > 0) {
                //                           console.log("");
                //                           console.log(
                //                             " *********************************************************"
                //                           );
                //                           console.log(
                //                             " * CHA-CHING *    " +
                //                               prof +
                //                               " big 8====> play, well done!"
                //                           );
                //                           console.log(
                //                             " *********************************************************"
                //                           );
                //                           console.log("");
                //                         } else {
                //                           console.log("");
                //                           console.log(":(   OSRALO NAS    :(");
                //                           console.log("");
                //                         }
                //                         ethStatus = res;
                //                       });
                //                   })
                //                   .on("error", function (error, receipt) {
                //                     console.log("skusam zas backswap");
                //                     bsRetry();
                //                     console.log(error);
                //                   });
                //               });
                //           });
                //       }
                //     });
                // }

                // tradeHelperContract.methods
                //   .back(
                //     minAmountOutbackSwap,
                //     [token2address, token1address],
                //     BigNumber(actualTime).plus(BigNumber(1000)),
                //     "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                //     BigNumber("1234567890123456789012345678")
                //   )
                //   .send({
                //     from: bsWallet[0].address,
                //     gas: BigNumber(req.body.gas).times(BigNumber(4)),
                //     gasPrice: BigNumber(req.body.gasPrice).minus(
                //       BigNumber(2000000000)
                //     ),
                //     value: 0,
                //   })
                //   .on("transactionHash", function (hash) {
                //     const time = new Date();
                //     console.log(
                //       time.getHours() +
                //         ":" +
                //         time.getMinutes() +
                //         ":" +
                //         time.getSeconds() +
                //         ":" +
                //         time.getMilliseconds() +
                //         " BS TX PENDING " +
                //         hash
                //     );
                //     web3.eth.getBlockNumber().then((blockNumber) => {
                //       fs.appendFile(
                //         "priceLog.csv",
                //         time.getHours() +
                //           ":" +
                //           time.getMinutes() +
                //           ":" +
                //           time.getSeconds() +
                //           ":" +
                //           time.getMilliseconds() +
                //           "," +
                //           blockNumber +
                //           "," +
                //           token1Amount +
                //           "," +
                //           token2Amount +
                //           "," +
                //           token2address +
                //           "," +
                //           "BS TX PENDING" +
                //           "," +
                //           hash +
                //           "\r\n",
                //         function (err) {
                //           if (err) throw err;
                //         }
                //       );
                //     });
                //   })
                //   .once("receipt", function (receipt) {
                //     console.log("");
                //     const time = new Date();
                //     console.log(
                //       time.getHours() +
                //         ":" +
                //         time.getMinutes() +
                //         ":" +
                //         time.getSeconds() +
                //         ":" +
                //         time.getMilliseconds() +
                //         " BS ON RECEIPT "
                //     );                   
                //     web3.eth.getBlockNumber().then((blockNumber) => {
                //       fs.appendFile(
                //         "priceLog.csv",
                //         time.getHours() +
                //           ":" +
                //           time.getMinutes() +
                //           ":" +
                //           time.getSeconds() +
                //           ":" +
                //           time.getMilliseconds() +
                //           "," +
                //           blockNumber +
                //           "," +
                //           token1Amount +
                //           "," +
                //           token2Amount +
                //           "," +
                //           token2address +
                //           "," +
                //           "BS ON RECEIPT" +
                //           "\r\n",
                //         function (err) {
                //           if (err) throw err;
                //         }
                //       );
                //     });

                //     intrade = 0;
                //   })
                

                exec("start redalert.mp3", (error, stdout, stderr) => {});
              }
              // SPOT PENDING VIABLE PENDING TRANSACTION
              // SPOT PENDING VIABLE PENDING TRANSACTION
              // SPOT PENDING VIABLE PENDING TRANSACTION

              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
              // if (req.body.hash in pendingData) {
              //   if (
              //     pendingData[req.body.hash].acceptable === 1 &&
              //     req.body.status != "pending"
              //   ) {
              //     console.log("");
              //     console.log("");

              //     const time = new Date();
              //     console.log(
              //       time.getHours() +
              //         ":" +
              //         time.getMinutes() +
              //         ":" +
              //         time.getSeconds() +
              //         ":" +
              //         time.getMilliseconds() +
              //         " TRADE END " +
              //         req.body.status
              //     );

              //     web3.eth.getBlockNumber().then((blockNumber) => {
              //       fs.appendFile(
              //         "priceLog.csv",
              //         time.getHours() +
              //           ":" +
              //           time.getMinutes() +
              //           ":" +
              //           time.getSeconds() +
              //           ":" +
              //           time.getMilliseconds() +
              //           "," +
              //           blockNumber +
              //           "," +
              //           token1Amount +
              //           "," +
              //           token2Amount +
              //           "," +
              //           token2address +
              //           "," +
              //           "TRADE END " +
              //           "\r\n",
              //         function (err) {
              //           if (err) throw err;
              //         }
              //       );
              //     });
                  
              //   }
              // }

              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION
              // CONFIRM OF VIABLE TRANSACTION

              // //LOG
              // //LOG
              // //LOG
              // const tokenContract1 = new web3.eth.Contract(
              //   UniswapTokenABI,
              //   token1address
              // );
              // const tokenContract2 = new web3.eth.Contract(
              //   UniswapTokenABI,
              //   token2address
              // );

              // tokenContract1.methods
              //   .symbol()
              //   .call()
              //   .then(function (result) {
              //     token1symbol = result;
              //     tokenContract2.methods
              //       .symbol()
              //       .call()
              //       .then(function (result2) {
              //         token2symbol = result2;
              //         if (req.body.hash in pendingData) {
              //           LogAll(
              //             req,
              //             token1symbol,
              //             token2symbol,
              //             pendingData[req.body.hash].token1Amount_pending,
              //             pendingData[req.body.hash].token2Amount_pending,
              //             token1Amount,
              //             token2Amount,
              //             pendingData[req.body.hash].totalGas,
              //             pendingData[req.body.hash].frontRunAmount_min,
              //             pendingData[req.body.hash].frontRunAmount_bottom,
              //             pendingData[req.body.hash].frontRunAmount_final,
              //             pendingData[req.body.hash].frontRunAmount_top,
              //             pendingData[req.body.hash].frontRunAmount_max,

              //             pendingData[req.body.hash].profitAfterGas_min,
              //             pendingData[req.body.hash].profitAfterGas_bottom,
              //             pendingData[req.body.hash].profitAfterGas_final,
              //             pendingData[req.body.hash].profitAfterGas_top,
              //             pendingData[req.body.hash].profitAfterGas_max,
              //             spotTime,
              //             tokenAllowed,
              //             pendingData[req.body.hash].acceptable
              //           );
              //         }
              //         if (req.body.status != "pending") {
              //           delete pendingData[req.body.hash];
              //         }
              //       });
              //   });
              // //LOG
              // //LOG
              // //LOG
             
       
    });
  res.status(200).end();
});


console.log("letsgo");
console.log("");
// Start express on the defined port
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
