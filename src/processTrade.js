import fs from "fs";
import {slipFR_allowed, slipFR_expected, sushiRouter, uniRouter} from "./constants.js";
import * as abiDecoder from "abi-decoder";
import sushiRouterABI from "./abi/sushiRouterABI.js";
import {expectedProfit, getReserves, max_frontRunAmount} from "./supportFns.js";

export const processTrade = async (request) => {
  let context = await createContext(augmentRequest(request));
  console.log('here goes context');
  console.log(context);
  if (checkContext(context)) {
    console.log('that trade was good!');
    console.log(augmentRequest(request));
    // doFsTrade(context);
    // doBsTrade(context);
  }
}

const augmentRequest = (req) => {
  if (req.body.to.toLowerCase() === uniRouter.toLowerCase()) {
    return req;
  } else if (req.body.to.toLowerCase() === sushiRouter.toLowerCase()) {

    const hexData = req.body.input;
    abiDecoder.addABI(sushiRouterABI);
    const decoded = abiDecoder.decodeMethod(hexData);

    _.set(req, "body.contractCall.contractAddress", req.body.to);
    _.set(req, "body.contractCall.methodName", decoded.name);
    _.set(req, "body.contractCall.params.amountOutMin", decoded.params[0].value);
    _.set(req, "body.contractCall.params.path", decoded.params[1].value);
    _.set(req, "body.contractCall.params.deadline", decoded.params[3].value);

    return req;
  }
}

const createContext = async (req) => {
  // const spotDate = new Date();
  // let tradeFrom = "";

  if (req.body.contractCall.methodName !== "swapExactETHForTokens") {
    return null;
  } else {
    const token1address = req.body.contractCall.params.path[0];
    const token2address = req.body.contractCall.params.path[1];

    let allowedTokens = JSON.parse(fs.readFileSync("tokens.json"));
    const tokenAllowed = allowedTokens.includes(token2address.toLowerCase());

    const reserves = await getReserves(2, token1address, token2address);
    const reserve1_to = BigNumber(reserves.reserve1_to);
    const reserve2_to = BigNumber(reserves.reserve2_to);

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

    var ourGasPrice = gasPrice.times(BigNumber(5));

    // if (BigNumber(maxGassTracked).isGreaterThan(maxGasPrice)) {
    //   ourGasPrice = maxGasPrice;
    // }

    const gasFr = BigNumber(ourGasPrice).times(gas);
    const gasBs = BigNumber(gasPrice).times(gas);

    const totalGas = gasFr.plus(gasBs);

    const frontRunAmount_min = BigNumber(totalGas)
      .div(BigNumber(expectedProfit_max))
      .times(BigNumber(frontRunAmount_max));

    //fixme
    const ethStatus = new BigNumber(5000000000000000000);

    var finalAmount = ethStatus
      .minus(BigNumber(totalGas))
      .minus(BigNumber(100000000000000000));
    if (
      ethStatus
        .minus(BigNumber(totalGas))
        .minus(BigNumber(100000000000000000))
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

    var minAcceptableProfit = BigNumber(4000000000000000000);
    var maxAffordableGas = BigNumber(expectedProfit_final)
      .minus(minAcceptableProfit)
      .minus(gasBs)
      .div(BigNumber(1000000000));

    var profitAfterGas_final = BigNumber(expectedProfit_final).minus(
      totalGas
    );
    if (finalAmount === 0) {
      expectedProfit_final = 0;
      profitAfterGas_final = 0;
    }

    const deadLine = BigNumber(req.body.contractCall.params.deadline).minus(
      BigNumber(5)
    );

    const actualTime = BigNumber(new Date().getTime()).dividedToIntegerBy(
      BigNumber(1000)
    );

    const notExpired = actualTime.isLessThan(deadLine);

    return {
      amount: finalAmount,
      minAmountOut: minAmountOut_final,
      profit: expectedProfit_final,
      gasPrice: gasPrice,
      gasEstimation: ourGasPrice,
      maxAffordableGas: maxAffordableGas,
      notExpired: notExpired,
      status: req.body.status,
      tokenAllowed: tokenAllowed,
      router: req.body.to,
    }
  }
}

const checkContext = (context) => {
  return context.amount.isGreaterThan(new BigNumber(0))
    && context.profit.isGreaterThan(new BigNumber(0))
    && context.notExpired
    && context.status === 'pending';
}