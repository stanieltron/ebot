// Require express and body-parser

import express from "express";
import util from "util";

import bodyParser from "body-parser";
import Web3 from "web3";
import fs from "fs";
//import BigNumber from "big-integer";
import math, { sluDependencies } from "mathjs";

import UniswapFactoryABI from "./uniswapFactoryAbi.js";
import UniswapTokenPairABI from "./uniswapTokenPairABI.js";
import UniswapTokenABI from "./uniswapTokenABI.js";
import UniswapRouterABI from "./uniswapRouterABI.js";
import BigNumber from "bignumber.js"
import { timeStamp } from "console";


const app = express();
const PORT = 3000;

// Tell express to use body-parser's JSON parsing
app.use(bodyParser.json());

var web3 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

const factoryContract = new web3.eth.Contract(
  UniswapFactoryABI, // import the contracts's ABI and use it here
  "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f"
);




const frontRunAmount = (amountI, reserveI, reserveOu, minAmountOu) => {
  const amountIn = BigNumber(amountI)
  const reserveIn = BigNumber(reserveI)
  const reserveOut = BigNumber(reserveOu)
  const minAmountOut = BigNumber(minAmountOu)

  const B = BigNumber(-994009).times(amountIn).times(minAmountOut).minus(BigNumber(1997000).times(reserveIn).times(minAmountOut)) ;
  const D1 = BigNumber(994009).times(BigNumber(994009)).times(amountIn).times(amountIn).times(minAmountOut).times(minAmountOut)
  const D2 = BigNumber(1997000).times(BigNumber(1997000)).times(reserveIn).times(reserveIn).times(minAmountOut).times(minAmountOut)
  const D3 = BigNumber(3988000000000).times(reserveIn).times(reserveIn).times(minAmountOut).times(minAmountOut)
  const D4 = BigNumber(5964054000).times(amountIn).times(reserveIn).times(minAmountOut).times(minAmountOut)
  const D5 = BigNumber(3976036000000).times(reserveIn).times(reserveOut).times(amountIn).times(minAmountOut);

  // const D =
  //   BigNumber(994009).times(BigNumber(994009)).times(amountIn).times(amountIn).times(minAmountOut).times(minAmountOut) +
  //   BigNumber(1997000) * BigNumber(1997000) * reserveIn * reserveIn * minAmountOut * minAmountOut -
  //   BigNumber(3988000000000) * reserveIn * reserveIn * minAmountOut * minAmountOut -
  //   BigNumber(5964054000) * amountIn * reserveIn * minAmountOut * minAmountOut +
  //   BigNumber(3976036000000) * reserveIn * reserveOut * amountIn * minAmountOut;

  const D = D1.plus(D2).minus(D3).minus(D4).plus(D5)
  const SqrtD = D.sqrt()
  const AC_4 = BigNumber(1994000).times(BigNumber(minAmountOut))
  const maxFrontRunAmount = B.plus(SqrtD).div(AC_4)
 // const maxFrontRunAmount = (-B + Math.sqrt(D)) / AC_4;

  return maxFrontRunAmount;
  
};

const minRunAmount = (amountI, reserveI, reserveOu, totalGa) => {
  const amountIn = BigNumber(amountI)
  const reserveIn = BigNumber(reserveI)
  const reserveOut = BigNumber(reserveOu)
  const totalGas = BigNumber(totalGa)

  const B1 = BigNumber(-5991000).times(reserveOut).times(reserveIn).times(reserveIn)
  const B2 = BigNumber(991026973).times(reserveOut).times(amountIn).times(amountIn)
  const B3 = BigNumber(1985035973).times(reserveOut).times(reserveIn).times(amountIn)
  const B4 = BigNumber(-1991009000).times(reserveOut).times(reserveIn).times(totalGas)
  const B5 = BigNumber(-991026973).times(reserveOut).times(amountIn).times(totalGas)
  const B = B1.plus(B2).plus(B3).plus(B4).plus(B5)

  const D1 = BigNumber(5991000).times(reserveOut).times(reserveIn).times(reserveIn)
  const D2 = BigNumber(-991026973).times(reserveOut).times(amountIn).times(amountIn)
  const D3 = BigNumber(-1985035973).times(reserveOut).times(reserveIn).times(amountIn)
  const D4 = BigNumber(1991009000).times(reserveOut).times(reserveIn).times(totalGas)
  const D5 = BigNumber(991026973).times(reserveOut).times(amountIn).times(totalGas)
  const D_1 = D1.plus(D2).plus(D3).plus(D4).plus(D5)

  const D6 =  BigNumber(4000000000).times(reserveOut).times(reserveIn).times(reserveIn).times(totalGas)
  const D7 =  BigNumber(1991009000).times(reserveOut).times(reserveIn)
  const D8 = BigNumber(991026973).times(reserveOut).times(amountIn)
  const D_2 = D6.times(D7.plus(D8))

  const D = D_1.times(D_1).minus(D_2)
  const SqrtD = D.sqrt()
  const AC_4 = BigNumber(2).times(BigNumber(1991009000).times(reserveOut).times(reserveIn).plus(BigNumber(991026973).times(reserveOut).times(amountIn)))

  const minRunAmount = B.minus(SqrtD).div(AC_4)

  return minRunAmount  
};

const expectedProfit = (amountIn_frontru, amountIn_trad, reserveI, reserveOu) => {
  const amountIn_frontrun = BigNumber(amountIn_frontru)
  const amountIn_trade = BigNumber(amountIn_trad)
  const reserveIn = BigNumber(reserveI)
  const reserveOut = BigNumber(reserveOu)

  const amountOut_frontrun_num =amountIn_frontrun.times(BigNumber("997")).times(reserveOut)
  const amountOut_frontrun_denom = reserveIn.times(BigNumber(1000)).plus(amountIn_frontrun.times(BigNumber(997)))
  const amountOut_frontrun = amountOut_frontrun_num.div(amountOut_frontrun_denom)

  const reserveIn_AF = reserveIn.plus(amountIn_frontrun);
  const reserveOut_AF = reserveOut.minus(amountOut_frontrun);

  const amountOut_trade_num = amountIn_trade.times(BigNumber("997")).times(reserveOut_AF)
  const amountOut_trade_denom = reserveIn_AF.times(BigNumber(1000)).plus(amountIn_trade.times(BigNumber(997)))
  const amountOut_trade = amountOut_trade_num.div(amountOut_trade_denom)

  const reserveIn_AT = reserveIn_AF.plus(amountIn_trade);
  const reserveOut_AT = reserveOut_AF.minus(amountOut_trade);

  const amountOut_tradeBack_num = amountOut_frontrun.times(BigNumber("997")).times(reserveIn_AT)
  const amountOut_tradeBack_denom = reserveOut_AT.times(BigNumber(1000)).plus(amountOut_frontrun.times(BigNumber(997)))
  const amountOut_tradeBack = amountOut_tradeBack_num.div(amountOut_tradeBack_denom)

  const expectedProfit = amountOut_tradeBack.minus(amountIn_frontrun)

  return expectedProfit;
};

const amountOut = (amountIn, reserveIn, reserveOut) => {
  
  const amountOut =
  (BigNumber(amountIn) * BigNumber(997) * BigNumber(reserveOut)) /
  (BigNumber(reserveIn) * BigNumber(1000) + BigNumber(amountIn) * BigNumber(997))

  return amountOut
}

// wrong names of variables
// amount out not counting in price change with actual frontrun trade
const expected_amountOut_tradeBack = (amountIn_frontru, amountIn_trad, reserveI, reserveOu) => {
  const amountIn_frontrun = BigNumber(amountIn_frontru)
  const amountIn_trade = BigNumber(amountIn_trad)
  const reserveIn = BigNumber(reserveI)
  const reserveOut = BigNumber(reserveOu)

  const amountOut_frontrun_num =amountIn_frontrun.times(BigNumber("997")).times(reserveOut)
  const amountOut_frontrun_denom = reserveIn.times(BigNumber(1000)).plus(amountIn_frontrun.times(BigNumber(997)))
  const amountOut_frontrun = amountOut_frontrun_num.div(amountOut_frontrun_denom)

  const reserveIn_AF = reserveIn;
  const reserveOut_AF = reserveOut;

  const amountOut_trade_num = amountIn_trade.times(BigNumber("997")).times(reserveOut_AF)
  const amountOut_trade_denom = reserveIn_AF.times(BigNumber(1000)).plus(amountIn_trade.times(BigNumber(997)))
  const amountOut_trade = amountOut_trade_num.div(amountOut_trade_denom)

  const reserveIn_AT = reserveIn_AF.plus(amountIn_trade);
  const reserveOut_AT = reserveOut_AF.minus(amountOut_trade);

  const amountOut_tradeBack_num = amountOut_frontrun.times(BigNumber("997")).times(reserveIn_AT)
  const amountOut_tradeBack_denom = reserveOut_AT.times(BigNumber(1000)).plus(amountOut_frontrun.times(BigNumber(997)))
  const amountOut_tradeBack = amountOut_tradeBack_num.div(amountOut_tradeBack_denom)

  return amountOut_tradeBack;
};



const log = (
  req,
  token1symbol,
  token2symbol,
  token1Amount,
  token2Amount,
  expectedPriceFormula,
  expectedPriceUniSwap,
  maxFrontRunAmount,
  expectedProf,
  totalGas,
  profitAfterGas,

  token1Amount_expectedAfterTrade,
  token2Amount_expectedAfterTrade,

  frontRunAmount_min,
  tradeBack_min,
  realTradeBack_min,
  profit_min,
  realProfit_min,
  profitAfterGas_min,
  realProfitAfterGas_min,

  frontRunAmount_mid,
  tradeBack_mid,
  realTradeBack_mid,
  profit_mid,
  realProfit_mid,
  profitAfterGas_mid,
  realProfitAfterGas_mid,
                      
  frontRunAmount_max,
  tradeBack_max,
  realTradeBack_max,
  profit_max,
  realProfit_max,
  profitAfterGas_max,
  realProfitAfterGas_max,

  value_pending,
  amountOut_pending,
) => {
  const status = req.body.status ? req.body.status : "";
  const hash = req.body.hash ? req.body.hash : "";
  const value = req.body.value ? req.body.value : "";
  const gas = req.body.gas ? req.body.gas : "";
  const gasPrice = req.body.gasPrice ? req.body.gasPrice : "";
  const gasUsed = req.body.gasUsed ? req.body.gasUsed : "";
  const failureReason = req.body.failureReason ? req.body.failureReason : "";
  const timeStamp = req.body.timeStamp ? req.body.timeStamp : "";
  const timePending = req.body.timePending ? req.body.timePending : "";
  const blockHash = req.body.blockHash ? req.body.blockHash : "";
  const blockNumber = req.body.blockNumber ? req.body.blockNumber : "";
  const transactionIndex = req.body.transactionIndex
    ? req.body.transactionIndex
    : "";
  const input = req.body.input ? req.body.input : "";
  const contractType = req.body.contractCall.contractType
    ? req.body.contractCall.contractType
    : "";
  const contractAddress = req.body.contractCall.contractAddress
    ? req.body.contractCall.contractAddress
    : "";
  const methodName = req.body.contractCall.methodName
    ? req.body.contractCall.methodName
    : "";
  const amountOutMin = req.body.contractCall.params.amountOutMin
    ? req.body.contractCall.params.amountOutMin
    : "";
  const params_path_1 = req.body.contractCall.params.path
    ? req.body.contractCall.params.path[0]
    : "";
  const params_path_2 = req.body.contractCall.params.path
    ? req.body.contractCall.params.path[1]
    : "";
  const deadline = req.body.contractCall.params.deadline
    ? req.body.contractCall.params.deadline
    : "";

  fs.appendFile(
    "mempoolLog.csv",

    status +
      "," +
      hash +
      "," +
      value +
      "," +
      gas +
      "," +
      gasPrice +
      "," +
      gasUsed +
      "," +
      failureReason +
      "," +
      timeStamp +
      "," +
      timePending +
      "," +
      blockHash +
      "," +
      blockNumber +
      "," +
      transactionIndex +
      "," +
      input +
      "," +
      contractType +
      "," +
      contractAddress +
      "," +
      methodName +
     
      "," +
      params_path_1 +
      "," +
      params_path_2 +
      "," +
      deadline +
      "," +
      "" +
      "," +
      token1symbol +
      "," +
      token2symbol +
      "," +
      token1Amount +
      "," +
      token2Amount +    
      "," +
      expectedPriceFormula +
      "," +
      expectedPriceUniSwap +
      "," +
      amountOutMin +
      "," +
      maxFrontRunAmount +
      "," +
      expectedProf +
      "," +
      totalGas +
      "," +
      profitAfterGas +
      "," +
      token1Amount_expectedAfterTrade +
      "," +
      token2Amount_expectedAfterTrade +
       "," +
      frontRunAmount_min +
      "," +
      tradeBack_min +
      "," +
      realTradeBack_min +
      "," +
      profit_min +
      "," +
      realProfit_min +
      "," +
      profitAfterGas_min +
      "," +
      realProfitAfterGas_min +
      "," +
    
      frontRunAmount_mid +
      "," +
      tradeBack_mid +
      "," +
      realTradeBack_mid +
      "," +
      profit_mid +
      "," +
      realProfit_mid +
      "," +
      profitAfterGas_mid +
      "," +
      realProfitAfterGas_mid +
      "," +
                          
      frontRunAmount_max +
      "," +
      tradeBack_max +
      "," +
      realTradeBack_max +
      "," +
      profit_max +
      "," +
      realProfit_max +
      "," +
      profitAfterGas_max +
      "," +
      realProfitAfterGas_max +
      "," +
      value_pending +
      "," +
      amountOut_pending +
      "\r\n",
    function (err) {
      if (err) throw err;
    }
  );

  fs.appendFile(
    "fullLog.txt",
    util.inspect(req.body, false, null, true /* enable colors */),
    function (err) {
      if (err) throw err;
    }
  );
};

fs.stat("mempoolLog.csv", function (err, stat) {
  if (err == null) {
  } else if (err.code === "ENOENT") {
    // file does not exist
    fs.appendFile(
      "mempoolLog.csv",

      "status" +
      "," +
      "hash" +
      "," +
      "value" +
      "," +
      "gas" +
      "," +
      "gasPrice" +
      "," +
      "gasUsed" +
      "," +
      "failureReason" +
      "," +
      "timeStamp" +
      "," +
      "timePending" +
      "," +
      "blockHash" +
      "," +
      "blockNumber" +
      "," +
      "transactionIndex" +
      "," +
      "input" +
      "," +
      "contractType" +
      "," +
      "contractAddress" +
      "," +
      "methodName" +
      "," +
      "params_path_1" +
      "," +
      "params_path_2" +
      "," +
      "deadline" +
      "," +
      "" +
      "," +
      "token1symbol" +
      "," +
      "token2symbol" +
      "," +
      "token1Amount" +
      "," +
      "token2Amount" +    
      "," +
      "expectedPriceFormula" +
      "," +
      "expectedPriceUniSwap" +
      "," +
      "amountOutMin" +
      "," +
      "maxFrontRunAmount" +
      "," +
      "expectedProf" +
      "," +
      "totalGas" +
      "," +
      "profitAfterGas" +
      "," +
      "token1Amount_expectedAfterTrade" +
      "," +
      "token2Amount_expectedAfterTrade" +
      "," +
      "frontRunAmount_min" +
      "," +
      "tradeBack_min" +
      "," +
      "realTradeBack_min" +
      "," +
      "profit_min" +
      "," +
      "realProfit_min" +
      "," +
      "profitAfterGas_min" +
      "," +
      "realProfitAfterGas_min" +
      "," +
    
      "frontRunAmount_mid" +
      "," +
      "tradeBack_mid" +
      "," +
      "realTradeBack_mid" +
      "," +
      "profit_mid" +
      "," +
      "realProfit_mid" +
      "," +
      "profitAfterGas_mid" +
      "," +
      "realProfitAfterGas_mid" +
      "," +
                          
      "frontRunAmount_max" +
      "," +
      "tradeBack_max" +
      "," +
      "realTradeBack_max" +
      "," +
      "profit_max" +
      "," +
      "realProfit_max" +
      "," +
      "profitAfterGas_max" +
      "," +
      "realProfitAfterGas_max" +
      "," +
      "value_pending" +
      "," +
      "amountOut_pending" +
      "\r\n",

      function (err) {
        if (err) throw err;
      }
    );
  } else {
    console.log("Some other error: ", err.code);
  }
});

// PENDING PHASE FILLED IN VARIABLES
const pendingData = {}

var confirmedTime = ""


console.log(new Date().getTime() / 1000)

var intrade = 0;
var counter = 0;
var ourFrontRunReceipt = null;
var ourBackSwapReceipt = null;
app.post("/hook", async (req, res) => {
  console.log("");
  console.log("");
  

  const methodName = req.body.contractCall
  ? req.body.contractCall.methodName
  : "";
  const dateOfAccepting = new Date().toISOString();
  counter++;
  
  var token1symbol = "";
  var token2symbol = "";

  var token1Amount = 0;
  var token2Amount = 0;
  var expectedPriceUniSwap = 0;
  const amountIn = req.body.value
  const valueHuman = BigNumber(req.body.value).div(BigNumber(1000000000000000000))
  console.log(counter + " " + methodName + " " + req.body.status + " " + valueHuman + " " + req.body.hash);
 
    
    var pairAddress = "";
    const token1address = req.body.contractCall.params.path[0];
    const token2address = req.body.contractCall.params.path[1];
    
    await factoryContract.methods
      .getPair(
        req.body.contractCall.params.path[0],
        req.body.contractCall.params.path[1]
      )
      .call()
      .then(function (result) {
        pairAddress = result;
        const dateOfPairAddress = new Date().toISOString();
        // console.log(
        //   counter + " " + "GET PAIR ADRESS: " + dateOfPairAddress
        // );

        const tokenPairContract = new web3.eth.Contract(
          UniswapTokenPairABI, // import the contracts's ABI and use it here
          pairAddress
        );

        tokenPairContract.methods
          .getReserves()
          .call()
          .then(async function (result) {
            
            const dateOfReserves = new Date().toISOString();

            tokenPairContract.methods
              .token0()
              .call()
              .then(async function (result2) {
                
                if (req.body.contractCall.params.path[0] === result2) {
                  token1Amount = BigNumber(result._reserve0);
                  token2Amount = BigNumber(result._reserve1);
                 
                } else {
                  token1Amount = BigNumber(result._reserve1);
                  token2Amount = BigNumber(result._reserve0);
                }
                
                const expectedPriceFormula = amountOut(req.body.value, token1Amount, token2Amount)
                
                const routerContract = new web3.eth.Contract(
                  UniswapRouterABI,
                  "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
                );

                await routerContract.methods
                  .getAmountOut(req.body.value, token1Amount, token2Amount)
                  .call()
                  .then(function (result) {
                    expectedPriceUniSwap = result;
                  });
                //Get price from formula and from uniswap

                //Get token symbols
                const tokenContract1 = new web3.eth.Contract(
                  UniswapTokenABI,
                  token1address
                );
                const tokenContract2 = new web3.eth.Contract(
                  UniswapTokenABI,
                  token2address
                );
                
                await tokenContract1.methods
                  .symbol()
                  .call()
                  .then(function (result) {
                    token1symbol = result;
                  });
                await tokenContract2.methods
                  .symbol()
                  .call()
                  .then(function (result) {
                    token2symbol = result;
                  });
                //Get token symbols
                
                console.log(
                  counter +
                    " " +
                    token1symbol +
                    " " +
                    token2symbol 
                );

                const gasUsed = req.body.gas * req.body.gasPrice;
                const totalGas = gasUsed * 2 *2;

                var frontRunAmount_max = 0;
                if (req.body.contractCall.params.amountOutMin) {
                  
                  frontRunAmount_max = frontRunAmount(
                    amountIn,
                    token1Amount,
                    token2Amount,
                    BigNumber(req.body.contractCall.params.amountOutMin)
                  );
                }
                const profit_max = expectedProfit(
                  frontRunAmount_max,
                  amountIn,
                  token1Amount,
                  token2Amount
                );

                //TODO this is an aprox number for now 
                //totalGas / expectedProf * maxFrontRun

                const frontRunAmount_min = BigNumber(totalGas).div(BigNumber(profit_max)).times(BigNumber(frontRunAmount_max))
                const profit_min = expectedProfit(
                  frontRunAmount_min,
                  amountIn,
                  token1Amount,
                  token2Amount
                );

                const frontRunAmount_mid = BigNumber(frontRunAmount_min).plus(BigNumber(frontRunAmount_max)).div(BigNumber(2))
                const profit_mid = expectedProfit(
                  frontRunAmount_mid,
                  amountIn,
                  token1Amount,
                  token2Amount
                );
                //TODO this is an aprox number for now 

                const profitAfterGas_min = profit_min - totalGas;
                const profitAfterGas_mid = profit_mid - totalGas;
                const profitAfterGas_max = profit_max - totalGas;

                

                  const deadLine = parseInt(req.body.contractCall.params.deadline) - 5
                 
                  const actualTime = new Date().getTime() / 1000
                  const notExpired = actualTime < deadLine
                 
                  const minAmountOutBuffer = (BigNumber(expectedPriceFormula).minus(BigNumber(req.body.contractCall.params.amountOutMin))).div(BigNumber(expectedPriceFormula)).times(BigNumber(100))
                  //(expectedPriceFormula-amountOutMin)/expectedPriceFormula*100
                  // console.log("ACT - DL: " + actualTime + " " + deadLine)
                  // console.log("notExpired " + notExpired)
                  // console.log("expectedPriceFormula " + expectedPriceFormula + " " + req.body.contractCall.params.amountOutMin)
                  // console.log("minAmountOutBuffer " + minAmountOutBuffer)
             

                  // console.log("profitMAX " + profit_max)
                  // console.log("totalGAst " + totalGas)
                  //  console.log("frontRunAmount_min " + frontRunAmount_min)
                  //  console.log("frontRunAmount_mid " + frontRunAmount_mid)
                  //  console.log("frontRunAmount_max " + frontRunAmount_max)
                  // // console.log("profitAfterGas_mid " + profitAfterGas_mid)



                  // console.log( "status: " + req.body.status) 
                  // if (req.body.status === "pending") {console.log("OK")} else {console.log("NOT OK")}
                  // console.log( "notExpired: " + notExpired) 

                  // console.log("frontRunAmount_mid " + BigNumber(frontRunAmount_mid) + "  " + BigNumber(10000000000000000000))
                  // if (BigNumber(frontRunAmount_mid).isGreaterThan(BigNumber(0)) ) {console.log("OK")} else {console.log("NOT OK")}
                  // if (BigNumber(frontRunAmount_mid).isLessThan(BigNumber(10000000000000000000)) ) {console.log("OK size")} else {console.log("NOT OK size")}
                  
                  // console.log("profitAfterGas_mid " + profitAfterGas_mid)
                  // if (BigNumber(profitAfterGas_mid).isGreaterThan(BigNumber(0)) ) {console.log("OK")} else {console.log("NOT OK")}
                  // console.log("minAmountOutBuffer " + minAmountOutBuffer)
                  // if (BigNumber(minAmountOutBuffer).isGreaterThan(BigNumber(1))) {console.log("OK")} else {console.log("NOT OK")}

// SPOT PENDING VIABLE PENDING TRANSACTION
                 // if ( req.body.status === "pending" && notExpired && BigNumber(frontRunAmount_mid) > 0  && BigNumber(frontRunAmount_mid) < BigNumber(10000000000000000000)  && BigNumber(profitAfterGas_mid) > 0 && minAmountOutBuffer > 1){
                   
                  if ( intrade = 0 && req.body.status === "pending" && BigNumber(frontRunAmount_max).isGreaterThan(BigNumber(0)) && BigNumber(profitAfterGas_max).isGreaterThan(BigNumber(0)) && notExpired && BigNumber(minAmountOutBuffer).isGreaterThan(BigNumber(1)) && BigNumber(frontRunAmount_mid).isLessThan(BigNumber(10000000000000000000)) ){
                  
                  intrade = 1  

                  


                  const token1Amount_expectedAfterTrade = BigNumber(token1Amount).plus(BigNumber(req.body.value))
                  const token2Amount_expectedAfterTrade = BigNumber(token2Amount).minus(BigNumber(expectedPriceFormula))
                  
                  const amountOutFrontRun_min = amountOut(frontRunAmount_min,token1Amount,token2Amount)
                  const amountOutFrontRun_mid = amountOut(frontRunAmount_mid,token1Amount,token2Amount)
                  const amountOutFrontRun_max = amountOut(frontRunAmount_max,token1Amount,token2Amount)
                  
                  const tradeBack_min = amountOut(amountOutFrontRun_min,token2Amount_expectedAfterTrade,token1Amount_expectedAfterTrade)
                  const tradeBack_mid = amountOut(amountOutFrontRun_mid,token2Amount_expectedAfterTrade,token1Amount_expectedAfterTrade)
                  const tradeBack_max = amountOut(amountOutFrontRun_max,token2Amount_expectedAfterTrade,token1Amount_expectedAfterTrade)

                  console.log("")
                  console.log("")

                  console.log("------------- TRADE START ----------------")
                  console.log("")
                  console.log("Expected " + frontRunAmount_mid + " ETH --> " + amountOutFrontRun_mid + " " + token2symbol)
                  console.log("Expected " + frontRunAmount_mid + " " + token2symbol +" --> " + tradeBack_mid + " ETH")  
                  console.log("Expected profit " + profitAfterGas_mid)
                  console.log("")
                  console.log("------------- TRADE START ----------------")

                  pendingData[req.body.hash] = {
                    token1Amount_expectedAfterTrade : token1Amount,
                    token2Amount_expectedAfterTrade : token2Amount,

                    amountOutFrontRun_min : amountOutFrontRun_min,
                    amountOutFrontRun_mid : amountOutFrontRun_mid,
                    amountOutFrontRun_max : amountOutFrontRun_max,

                    frontRunAmount_min : frontRunAmount_min,
                    frontRunAmount_mid : frontRunAmount_mid,
                    frontRunAmount_max : frontRunAmount_max,
                    
                    D_E_tradeBack_min : tradeBack_min,
                    D_E_tradeBack_mid : tradeBack_mid, 
                    D_E_tradeBack_max : tradeBack_max,

                    S_E_profitAfterGas_min : profitAfterGas_min,
                    S_E_profitAfterGas_mid : profitAfterGas_mid,
                    S_E_profitAfterGas_max : profitAfterGas_max,

                    S_E_profit_min : profit_min,
                    S_E_profit_mid : profit_mid,
                    S_E_profit_max : profit_max,

                    value_pending : req.body.value,
                    amountOut_pending : expectedPriceFormula,
                  }

                   console.log("-- TRADE START --------------")
                   console.log("hash: " + req.body.hash)

                 

                  log(
                    req,
                    token1symbol,
                    token2symbol,
                    token1Amount,
                    token2Amount,
                    expectedPriceFormula,
                    expectedPriceUniSwap,
                    frontRunAmount_max,
                    profit_max,
                    totalGas,
                    profitAfterGas_max,
                    
                    pendingData[req.body.hash].token1Amount_expectedAfterTrade,
                    pendingData[req.body.hash].token2Amount_expectedAfterTrade,

                    pendingData[req.body.hash].frontRunAmount_min,
                    pendingData[req.body.hash].tradeBack_min,
                    "",
                    pendingData[req.body.hash].profit_min,
                    "",
                    pendingData[req.body.hash].profitAfterGas_min,
                    "",

                    pendingData[req.body.hash].frontRunAmount_mid,
                    pendingData[req.body.hash].tradeBack_mid,
                    "",
                    pendingData[req.body.hash].profit_mid,
                    "",
                    pendingData[req.body.hash].profitAfterGas_mid,
                    "",
                    
                    pendingData[req.body.hash].frontRunAmount_max,
                    pendingData[req.body.hash].tradeBack_max,
                    "",
                    pendingData[req.body.hash].profit_max,
                    "",
                    pendingData[req.body.hash].profitAfterGas_max,
                    "",
                    
                    pendingData[req.body.hash].value_pending,
                    pendingData[req.body.hash].amountOut_pending,
                  );

                  //  SWAP ETH FOR TOKEN
                  factoryContract.methods.createPair(
                    '0x9c584ab3b2eb255d0bb1f071df384908c94f970b',
                    '0xb603cea165119701b58d56d10d2060fbfb3efad8'
                ).send({
                    from: wallet[0].address,
                    gas: 7000000,
                    gasPrice: 9000000000
                }).then(function(receipt){
                  ourFrontRunReceipt = receipt;



                  
                    console.log(receipt);
                });

                }
// SPOT PENDING VIABLE PENDING TRANSACTION

// CONFIRM OF VIABLE TRANSACTION                
                 if(req.body.hash in pendingData && req.body.status != "pending" ){
                  
                
                  console.log("")
                  console.log("")
                  console.log("-- TRADE END --------------")

                  console.log("-- TRADE END --------------")
                  console.log("hash: " + req.body.hash)

                  tokenPairContract.methods
                  .token0()
                  .call()
                  .then(async function (result2) {
                   // console.log("result2: " +  result2)
                    if (req.body.contractCall.params.path[0] === result2) {
                      token1Amount = BigNumber(result._reserve0);
                      token2Amount = BigNumber(result._reserve1);
                     
                    } else {
                      token1Amount = BigNumber(result._reserve1);
                      token2Amount = BigNumber(result._reserve0);
                    }
                
                    const realTradeBack_min = amountOut(pendingData[req.body.hash].amountOutFrontRun_min,token2Amount,token1Amount)
                    const realTradeBack_mid = amountOut(pendingData[req.body.hash].amountOutFrontRun_mid,token2Amount,token1Amount)
                    const realTradeBack_max = amountOut(pendingData[req.body.hash].amountOutFrontRun_max,token2Amount,token1Amount)

                    const realProfit_min = realTradeBack_min - pendingData[req.body.hash].frontRunAmount_min
                    const realProfit_mid = realTradeBack_mid - pendingData[req.body.hash].frontRunAmount_mid
                    const realProfit_max = realTradeBack_max - pendingData[req.body.hash].frontRunAmount_max
                    
                    const realProfitAfterGas_min = realProfit_min - totalGas
                    const realProfitAfterGas_mid = realProfit_mid - totalGas
                    const realProfitAfterGas_max = realProfit_max - totalGas
                   
                    log(
                      req,
                      token1symbol,
                      token2symbol,
                      token1Amount,
                      token2Amount,
                      expectedPriceFormula,
                      expectedPriceUniSwap,
                      frontRunAmount_max,
                      profit_max,
                      totalGas,
                      profitAfterGas_max,
                      
                      pendingData[req.body.hash].token1Amount_expectedAfterTrade,
                      pendingData[req.body.hash].token2Amount_expectedAfterTrade,

                      pendingData[req.body.hash].frontRunAmount_min,
                      pendingData[req.body.hash].tradeBack_min,
                      realTradeBack_min,
                      pendingData[req.body.hash].profit_min,
                      realProfit_min,
                      pendingData[req.body.hash].profitAfterGas_min,
                      realProfitAfterGas_min,

                      pendingData[req.body.hash].frontRunAmount_mid,
                      pendingData[req.body.hash].tradeBack_mid,
                      realTradeBack_mid,
                      pendingData[req.body.hash].profit_mid,
                      realProfit_mid,
                      pendingData[req.body.hash].profitAfterGas_mid,
                      realProfitAfterGas_mid,
                      
                      pendingData[req.body.hash].frontRunAmount_max,
                      pendingData[req.body.hash].tradeBack_max,
                      realTradeBack_max,
                      pendingData[req.body.hash].profit_max,
                      realProfit_max,
                      pendingData[req.body.hash].profitAfterGas_max,
                      realProfitAfterGas_max,

                      pendingData[req.body.hash].value_pending,
                      pendingData[req.body.hash].amountOut_pending,

                    )

                  delete pendingData[req.body.hash] 

                  //BACKSWAP
                  for (i = 0; i < 1800; i++){
                    if(ourFrontRunReceipt){
                     
                      factoryContract.methods.createPair(
                        '0x9c584ab3b2eb255d0bb1f071df384908c94f970b',
                        '0xb603cea165119701b58d56d10d2060fbfb3efad8'
                    ).send({
                        from: wallet[0].address,
                        gas: 7000000,
                        gasPrice: 9000000000
                    }).then(function(receipt){
                      ourBackSwapReceipt = receipt
                        console.log(receipt);
                    });

                      for (i = 0; i < 1800; i++){
                        if(ourBackSwapReceipt){
                          intrade = 0
                          ourFrontRunReceipt = null
                          ourBackSwapReceipt = null
                        }
                      }


                    }
                    //ask infura if hash z nasej transakcie = status confirmed
                    await sleep(1000)
                    
                  }

                  factoryContract.methods.createPair(
                    '0x9c584ab3b2eb255d0bb1f071df384908c94f970b',
                    '0xb603cea165119701b58d56d10d2060fbfb3efad8'
                ).send({
                    from: wallet[0].address,
                    gas: 7000000,
                    gasPrice: 9000000000
                }).then(function(receipt){




                  
                    console.log(receipt);
                });

                  const ourTxHash = ""
                  for (i = 0; i < 180; i++){
                    //ask infura if hash z nasej transakcie = status confirmed
                    await sleep(1000)
                    web3.eth.getTransaction(transactionHash [, callback])
                  }


                  });                  
                }
// CONFIRM OF VIABLE TRANSACTION 

// CLOSEST ANOTHER CONFIRMED TRANSACTION (NO PARAMS)
                //  if(req.body.hash != hash && req.body.status === "confirmed" && lastStatus === "confirmed"){
                //   console.log("-- NEXT CONFIRM --------------")
                //   console.log(req.body.hash)
                //   console.log(hash)
                //   console.log(req.body.hash!=hash)
                //   hash = ""
                  
                //   maxFrontRunAmount_pending = 0
                //   lastStatus = ""
                //   const nextConfirmedTime = new Date()
                //   const timeTillNextConfirm = Math.abs(nextConfirmedTime - confirmedTime)
                //   console.log("nextConfirmedTime: " + nextConfirmedTime)
                //   console.log("next confirm after: " + timeTillNextConfirm )
                //   confirmedTime = 0
                //   intrade =0
                  
                // }
// CLOSEST ANOTHER CONFIRMED TRANSACTION (NO PARAMS)


                // if (profitAfterGas > 0 && maxFrontRunAmount > 0 ){
                //   console.log("Profit:  " + profitAfterGas)
                
                
              
                
                
                // if(req.body.hash in pendingData ){

                // log(
                //   req,
                //   token1symbol,
                //   token2symbol,
                //   token1Amount,
                //   token2Amount,
                //   expectedPriceFormula,
                //   expectedPriceUniSwap,
                //   maxFrontRunAmount,
                //   expectedProf,
                //   totalGas,
                //   profitAfterGas,
                  
                //   pendingData[req.body.hash].token1Amount_expectedAfterTrade,
                //   pendingData[req.body.hash].token2Amount_expectedAfterTrade,
                //   pendingData[req.body.hash].expectedProfit_pending,
                //   pendingData[req.body.hash].maxFrontRunAmount_pending,
                //   pendingData[req.body.hash].expectedAmountOutTradeBack_pending,                    
                //   pendingData[req.body.hash].value_pending,
                //   pendingData[req.body.hash].amountOut_pending,
                // );
                
                // }
                // else{
                //   log(
                //     req,
                //     token1symbol,
                //     token2symbol,
                //     token1Amount,
                //     token2Amount,
                //     expectedPriceFormula,
                //     expectedPriceUniSwap,
                //     maxFrontRunAmount,
                //     expectedProf,
                //     totalGas,
                //     profitAfterGas,
                    
                //     "",
                //     "",
                //     "",
                //     "",
                //     "",
                //     "",
                //     "",
                   
                //   );
                // }

                // if(req.body.hash in pendingData && req.body.status != "pending" ){delete pendingData[req.body.hash]} 

              });
          });
      });
  // }
  res.status(200).end();
});

// Start express on the defined port
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
