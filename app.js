// Require express and body-parser

import express from "express";
import util from "util";

import bodyParser from "body-parser";
import Web3 from "web3";
import fs from "fs";
//import BigNumber from "big-integer";
import math from "mathjs";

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

// var web3 = new Web3(
//   "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
// );
// FIXME Gleb's ropsten key. Replace with own
var web3 = new Web3(
    "https://ropsten.infura.io/v3/9a465717c6db46d3b025b5a68a101221"
);

/////////////////////
// wallet file setup

// wallet file password
let password = 'kocur';

// wallet creation, run only ones to create the wallet file

// web3.eth.accounts.wallet.create(1);
// let encryptedWallet = web3.eth.accounts.wallet.encrypt(password);
// fs.writeFile('wallet.json', JSON.stringify(encryptedWallet), function (err,data) {
//     if (err) {
//         return console.log(err);
//     }
//     console.log(JSON.stringify(encryptedWallet));
// });

// wallet reading from file

let rawdata = fs.readFileSync('wallet.json');
let keystoreArray = JSON.parse(rawdata);
console.log(keystoreArray);
let wallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password);

/////////////////////

const factoryContract = new web3.eth.Contract(
  UniswapFactoryABI, // import the contracts's ABI and use it here
  "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f"
);

//////////////////
// sending tx example
// you can use address previously added to web3.eth.accounts.wallet
// here address is read from wallet object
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
//////////////////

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

const expectedProfit = (amountIn_frontru, amountIn_trad, reserveI, reserveOu) => {
  const amountIn_frontrun = BigNumber(amountIn_frontru)
  const amountIn_trade = BigNumber(amountIn_trad)
  const reserveIn = BigNumber(reserveI)
  const reserveOut = BigNumber(reserveOu)



  const amountOut_frontrun_num =amountIn_frontrun.times(BigNumber("997")).times(reserveOut)
  const amountOut_frontrun_denom = reserveIn.times(BigNumber(1000)).plus(amountIn_frontrun.times(BigNumber(997)))
  const amountOut_frontrun = amountOut_frontrun_num.div(amountOut_frontrun_denom)

  // const amountOut_frontrun = 
  //   (amountIn_frontrun * BigNumber("997") * reserveOut) /
  //   (reserveIn * BigNumber(1000) + amountIn_frontrun * BigNumber(997));

  const reserveIn_AF = reserveIn.plus(amountIn_frontrun);
  const reserveOut_AF = reserveOut.minus(amountOut_frontrun);

  const amountOut_trade_num = amountIn_trade.times(BigNumber("997")).times(reserveOut_AF)
  const amountOut_trade_denom = reserveIn_AF.times(BigNumber(1000)).plus(amountIn_trade.times(BigNumber(997)))
  const amountOut_trade = amountOut_trade_num.div(amountOut_trade_denom)

  // const amountOut_trade =
  //   (amountIn_trade * BigNumber(997) * reserveOut_AF) / 
  //   (reserveIn_AF * BigNumber(1000) + amountIn_trade * BigNumber(997));

  const reserveIn_AT = reserveIn_AF.plus(amountIn_trade);
  const reserveOut_AT = reserveOut_AF.minus(amountOut_trade);

  const amountOut_tradeBack_num = amountOut_frontrun.times(BigNumber("997")).times(reserveIn_AT)
  const amountOut_tradeBack_denom = reserveOut_AT.times(BigNumber(1000)).plus(amountOut_frontrun.times(BigNumber(997)))
  const amountOut_tradeBack = amountOut_tradeBack_num.div(amountOut_tradeBack_denom)


  // const amountOut_tradeBack =
  //   (amountOut_frontrun * BigNumber(997) * reserveIn_AT) /
  //   (reserveOut_AT * BigNumber(1000) + amountOut_frontrun * BigNumber(997));

  const expectedProfit = amountOut_tradeBack.minus(amountIn_frontrun)
  // console.log("******************************************************************")
  // // const   expectedProfit = amountOut_tradeBack - amountIn_frontrun
  // console.log("amountIn_frontrun " + amountIn_frontru)
  // console.log("amountIn_trade " + amountIn_trad)
  // console.log("reserveIn " + reserveI)
  // console.log("reserveOut " + reserveOu)
  // console.log("")

  //   console.log("amountIn_frontrun " + amountIn_frontrun)
  //   console.log("amountIn_trade " + amountIn_trade)
  //   console.log("reserveIn " + reserveIn)
  //   console.log("reserveOut " + reserveOut)
  //   console.log("")

  //   console.log("amountOut_frontrun " + amountOut_frontrun)
  //   console.log("reserveIn_AF " + reserveIn_AF)
  //   console.log("reserveOut_AF " + reserveOut_AF)
  //   console.log("")

  //   console.log("amountOut_trade " + amountOut_trade)
  //   console.log("reserveIn_AT " + reserveIn_AT)
  //   console.log("reserveOut_AT " + reserveOut_AT)
  //   console.log("")

  //   console.log("amountOut_tradeBack " + amountOut_tradeBack)
  //   console.log("")

  //   console.log("expectedProfit:  " + expectedProfit)
  //   console.log("******************************************************************")
  return expectedProfit;
};

const amountOut = (amountIn, reserveIn, reserveOut) => {
  const amountOut =
  (BigNumber(amountIn) * BigNumber(997) * BigNumber(reserveOut)) /
  (BigNumber(reserveIn) * BigNumber(1000) + BigNumber(amountIn) * BigNumber(997))

  

  return amountOut
}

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
                  profitAfterGas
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
        "\r\n",

      function (err) {
        if (err) throw err;
      }
    );
  } else {
    console.log("Some other error: ", err.code);
  }
});


var pendingHash = ""
var lastStatus = ""
var counter = 0;

app.post("/hook", async (req, res) => {
  console.log("---------------------");

 // console.log(util.inspect(req.body, false, null, true /* enable colors */));
  console.log("---------------------");
  // console.log(
  //   "status: " + req.body.status + " method: " + req.body.contractCall
  //     ? req.body.contractCall.methodName
  //     : ""
  // );
  const dateOfAccepting = new Date().toISOString();
  counter++;
  
  var token1symbol = "";
  var token2symbol = "";

  var token1Amount = 0;
  var token2Amount = 0;
  var expectedPriceUniSwap = 0;
  const amountIn = req.body.value

  console.log(counter + " " + "ACCEPTED         " + dateOfAccepting);

  // if (
  //   req.body.contractCall &&
  //   req.body.contractCall.methodName === "swapExactETHForTokens"
  // ) {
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
        console.log(
          counter + " " + "GET PAIR ADRESS: " + dateOfPairAddress + " " + result
        );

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
                console.log("result2: " +  result2)
                if (req.body.contractCall.params.path[0] === result2) {
                  token1Amount = BigNumber(result._reserve0);
                  token2Amount = BigNumber(result._reserve1);
                 
                } else {
                  token1Amount = BigNumber(result._reserve1);
                  token2Amount = BigNumber(result._reserve0);
                }
                console.log(
                  counter +
                    " " +
                    "GET RESERVES:    " +
                    dateOfReserves +
                    " " +
                    token1address +
                    " " +
                    token2address
                );

                //Get price from formula and from uniswap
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
                    token2symbol +
                    " " +
                    token1Amount +
                    " " +
                    token2Amount
                );

                var maxFrontRunAmount = 0;
                if (req.body.contractCall.params.amountOutMin) {
                  maxFrontRunAmount = frontRunAmount(
                    amountIn,
                    token1Amount,
                    token2Amount,
                    BigNumber(req.body.contractCall.params.amountOutMin)
                  );
                }

                const expectedProf = expectedProfit(
                  maxFrontRunAmount,
                  amountIn,
                  token1Amount,
                  token2Amount
                );
                
                const gasUsed = req.body.gas * req.body.gasPrice;
                const totalGas = gasUsed * 2;
                const profitAfterGas = expectedProf - totalGas * 2;

                // if (profitAfterGas > 0 && maxFrontRunAmount > 0 ){
                //   console.log("Profit:  " + profitAfterGas)
                  log(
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
                    profitAfterGas
                  );
                // }
               
              });
          });
      });
  // }
  res.status(200).end();
});

// Start express on the defined port
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
