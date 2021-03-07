import fs from "fs";
import {
  slipFR_allowed,
  slipFR_expected,
  SUSHI_MODE,
  sushiRouter,
  UNI_MODE,
  uniRouter,
} from "./constants.js";
import abiDecoder from "abi-decoder";
import sushiRouterABI from "./abi/sushiRouterABI.js";
import BigNumber from "bignumber.js";
import {
  amountOut,
  expectedProfit,
  getReserves,
  max_frontRunAmount,
} from "./supportFns.js";
import _ from "lodash";
import { setMaxGasTracked } from "./globals/maxGasTracked.js";
import { getPrices } from "./subscribePrices.js";
import { doFsTrade } from "./doFsTrade.js";
import { doBsTrade } from "./doBsTrade.js";
import { getInSlowBs } from "./globals/inSlowBs.js";
import { getEthStatus } from "./ethStatus.js";
import { getInFs } from "./globals/inFs.js";
import { createRequire } from "module";
import {getEthOnFsWallet} from "./ethOnWallet.js";

const require = createRequire(import.meta.url);
const { exec } = require("child_process");

export const processTrade = async (request) => {
  let context = {};
  try {
    context = await createContext(augmentRequest(request));
    logContext(context);
    if (checkContext(context)) {
      exec("start redalert.mp3", (error, stdout, stderr) => {});
      console.log("that trade was good!");

      setMaxGasTracked(new BigNumber(0));
      doFsTrade(context);
      doBsTrade(context);
    }
  } catch (e) {
    console.log("bad tx content " + e);
    return;
  }
};

export const logContext = (context) => {
  if (!getInFs() && !getInSlowBs()) {
    console.log("======================");
    console.log(
      "profit " +
        context.profit
          .div(BigNumber(1000000000000000000))
          .decimalPlaces(4)
          .toFixed(4) +
        " amount " +
        context.amount
          .div(BigNumber(1000000000000000000))
          .decimalPlaces(4)
          .toFixed(4) +
        " start gas " +
        context.gasEstimation
          .div(BigNumber(1000000000))
          .decimalPlaces(4)
          .toFixed(4)
    );
    console.log("token " + context.token + " allowed " + context.tokenAllowed);
    console.log(
      "router " +
        (isUniRouter(context.router) ? "uni" : "sushi") +
        " hash " +
        context.hash
    );
  }
};

const isUniRouter = (address) => {
  return address.toLowerCase() === uniRouter.toLowerCase();
};

const isSushiRouter = (address) => {
  return address.toLowerCase() === sushiRouter.toLowerCase();
};

const augmentRequest = (req) => {
  if (isUniRouter(req.body.to)) {
    return req;
  } else if (isSushiRouter(req.body.to)) {
    const hexData = req.body.input;
    abiDecoder.addABI(sushiRouterABI);
    const decoded = abiDecoder.decodeMethod(hexData);

    _.set(req, "body.contractCall.contractAddress", req.body.to);
    _.set(req, "body.contractCall.methodName", decoded.name);
    _.set(
      req,
      "body.contractCall.params.amountOutMin",
      decoded.params[0].value
    );
    _.set(req, "body.contractCall.params.path", decoded.params[1].value);
    _.set(req, "body.contractCall.params.deadline", decoded.params[3].value);

    return req;
  }
  return null;
};

const createContext = async (req) => {
  // const spotDate = new Date();

  if (req.body.contractCall.methodName !== "swapExactETHForTokens") {
    return null;
  } else {
    const token1address = req.body.contractCall.params.path[0];
    const token2address = req.body.contractCall.params.path[1];

    let allowedTokens = JSON.parse(fs.readFileSync("resources/tokens.json"));
    const tokenAllowed = allowedTokens.includes(token2address.toLowerCase());

    let reserves;
    if (isUniRouter(req.body.to)) {
      reserves = await getReserves(UNI_MODE, token1address, token2address);
    } else {
      reserves = await getReserves(SUSHI_MODE, token1address, token2address);
    }

    const reserve1_to = BigNumber(reserves.reserve1_to);
    const reserve2_to = BigNumber(reserves.reserve2_to);
    const pair_address = reserves.pairAddress_to;
    var frontRunAmount_max = BigNumber(0);
    if (req.body.contractCall.params.amountOutMin) {
      frontRunAmount_max = max_frontRunAmount(
        BigNumber(req.body.value),
        reserve1_to,
        reserve2_to,
        BigNumber(req.body.contractCall.params.amountOutMin)
      );
      frontRunAmount_max = frontRunAmount_max.decimalPlaces(0);
    }
    const expectedProfit_max = expectedProfit(
      frontRunAmount_max,
      BigNumber(req.body.value),
      reserve1_to,
      reserve2_to,
      0,
      0
    );
    const gas = BigNumber(req.body.gas);
    const gasPrice = BigNumber(req.body.gasPrice);

    var ourGasPrice = getPrices().traderPrice.times(new BigNumber(2));

    // if (BigNumber(maxGassTracked).isGreaterThan(maxGasPrice)) {
    //   ourGasPrice = maxGasPrice;
    // }

    const gasFr = BigNumber(ourGasPrice).times(new BigNumber(100000));
    const gasBs = BigNumber(getPrices().traderPrice).times(
      new BigNumber(100000)
    );

    const totalGas = gasFr.plus(gasBs);

    const frontRunAmount_min = BigNumber(totalGas)
      .div(BigNumber(expectedProfit_max))
      .times(BigNumber(frontRunAmount_max));

    const ethStatus = getEthStatus();
    const ethOnFsWallet = await getEthOnFsWallet();

    var finalAmount = ethStatus;
      // .minus(BigNumber(totalGas))
      // .minus(BigNumber(500000000000000000));
    if (
      ethStatus
        .minus(BigNumber(totalGas))
        .minus(BigNumber(500000000000000000))
        .isGreaterThan(frontRunAmount_max.times(BigNumber(0.9)))
    ) {
      finalAmount = frontRunAmount_max.times(BigNumber(0.9)).decimalPlaces(0);
    }

    const profitAfterGas_max = expectedProfit_max.minus(totalGas);

    const minAmountOut_final = amountOut(
      finalAmount,
      reserve1_to,
      reserve2_to,
      slipFR_allowed
    );

    var expectedProfit_final = expectedProfit(
      finalAmount,
      BigNumber(req.body.value),
      reserve1_to,
      reserve2_to,
      slipFR_expected,
      0
    );

    if (expectedProfit_final.isLessThan(new BigNumber(0))) {
      finalAmount = new BigNumber(0);
    }

    var minAcceptableProfit = BigNumber(4000000000000000000);
    var maxAffordableGas = BigNumber(expectedProfit_final)
      .minus(minAcceptableProfit)
      .minus(gasBs)
      .div(BigNumber(1000000000));

    var profitAfterGas_final = BigNumber(expectedProfit_final).minus(totalGas);
    if (finalAmount === new BigNumber(0)) {
      expectedProfit_final = new BigNumber(0);
      profitAfterGas_final = new BigNumber(0);
    }

    const deadLine = BigNumber(req.body.contractCall.params.deadline).minus(
      BigNumber(5)
    );

    const actualTime = BigNumber(new Date().getTime()).dividedToIntegerBy(
      BigNumber(1000)
    );

    const notExpired = actualTime.isLessThan(deadLine);
    setMaxGasTracked(ourGasPrice);

    return {
      amount: finalAmount,
      minAmountOut: minAmountOut_final,
      profit: expectedProfit_final,
      gasPrice: gasPrice,
      gasEstimation: ourGasPrice,
      totalGas: totalGas,
      maxAffordableGas: maxAffordableGas,
      notExpired: notExpired,
      status: req.body.status,
      tokenAllowed: tokenAllowed,
      router: req.body.to,
      token: token2address,
      pair_address: pair_address,
      maxFrontRunAmount: frontRunAmount_max,
      hash: req.body.hash,
      tries: 0,
      ethOnFsWallet: ethOnFsWallet
    };
  }
};

const checkContext = (context) => {
  return (
    context.amount.isGreaterThan(new BigNumber(0)) &&
    context.profit.isGreaterThan(context.totalGas.times(new BigNumber(2))) &&
    context.notExpired &&
    context.status === "pending" &&
    context.tokenAllowed &&
    !getInSlowBs() &&
    !getInFs() &&
    context.ethOnFsWallet.isGreaterThan(context.totalGas)
  );
};

const logToFile = (tx, context) => {};
