import fs from "fs";

const logAll = (
  req,
  token1,
  token2,
  pairAddress_to,
  reserve1_from_pending,
  reserve2_from_pending,
  reserve1_to_pending,
  reserve2_to_pending,
  reserve1_from,
  reserve2_from,
  reserve1_to,
  reserve2_to,
  totalGas,
  frontRunAmount_max,
  profitAfterGas_max,
  finalAmount,
  minAmountOut_final,
  expectedProfit_final,
  expectedProfit_final_0,
  expectedProfit_final_1,
  profitAfterGas_final,
  spotTime,
  tokenAllowed,
  acc,
  prices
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
          "amountOutMin" +
          "," +
          "params_path_1" +
          "," +
          "params_path_2" +
          "," +
          "deadline" +
          "," +
          "" +
          "," +
          "token1" +
          "," +
          "token2" +
          "," +
          "pairAddress_to" +
          "," +
          "reserve1_from_pending" +
          "," +
          "reserve2_from_pending" +
          "," +
          "reserve1_to_pending" +
          "," +
          "reserve2_to_pending" +
          "," +
          "reserve1_from" +
          "," +
          "reserve2_from" +
          "," +
          "reserve1_to" +
          "," +
          "reserve2_to" +
          "," +
          "totalGas" +
          "," +
          "frontRunAmount_max" +
          "," +
          "profitAfterGas_max" +
          "," +
          "finalAmount" +
          "," +
          "minAmountOut_final" +
          "," +
          "expectedProfit_final" +
          "," +
          "expectedProfit_final_0" +
          "," +
          "expectedProfit_final_1" +
          "," +
          "profitAfterGas_final" +
          "," +
          "spotTime" +
          "," +
          "tokenAllowed" +
          "," +
          "acc" +
          "," +
          "prices" +
          "," +
          "\r\n",

        function (err) {
          if (err) throw err;
        }
      );
    } else {
      console.log("Some other error: ", err.code);
    }
  });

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
      amountOutMin +
      "," +
      params_path_1 +
      "," +
      params_path_2 +
      "," +
      deadline +
      "," +
      "" +
      "," +
      token1 +
      "," +
      token2 +
      "," +
      pairAddress_to +
      "," +
      reserve1_from_pending +
      "," +
      reserve2_from_pending +
      "," +
      reserve1_to_pending +
      "," +
      reserve2_to_pending +
      "," +
      reserve1_from +
      "," +
      reserve2_from +
      "," +
      reserve1_to +
      "," +
      reserve2_to +
      "," +
      totalGas +
      "," +
      frontRunAmount_max +
      "," +
      profitAfterGas_max +
      "," +
      finalAmount +
      "," +
      minAmountOut_final +
      "," +
      expectedProfit_final +
      "," +
      expectedProfit_final_0 +
      "," +
      expectedProfit_final_1 +
      "," +
      profitAfterGas_final +
      "," +
      spotTime +
      "," +
      tokenAllowed +
      "," +
      acc +
      "," +
      prices[0] +
      "," +
      prices[1] +
      "," +
      prices[2] +
      "," +
      prices[3] +
      "," +
      prices[4] +
      "," +
      prices[5] +
      "," +
      prices[6] +
      // "," +
      // prices[7] +
      // "," +
      // prices[8] +
      // "," +
      // prices[9] +
      // "," +
      // prices[10] +
      // "," +
      // prices[11] +
      // "," +
      // prices[12] +
      // "," +
      // prices[13] +
      // "," +
      // prices[14] +
      // "," +
      // prices[15] +
      // "," +
      // prices[16] +
      // "," +
      // prices[17] +
      // "," +
      // prices[18] +
      // "," +
      // prices[19] +
      // "," +
      // prices[20] +
      // "," +
      // prices[21] +
      // "," +
      // prices[22] +
      // "," +
      // prices[23] +
      // "," +
      // prices[24] +
      // "," +
      // prices[25] +
      // "," +
      // prices[26] +
      // "," +
      // prices[27] +
      // "," +
      // prices[28] +
      // "," +
      // prices[29] +
      // "," +
      // prices[30] +
      // "," +
      // prices[31] +
      // "," +
      // prices[32] +
      // "," +
      // prices[33] +
      // "," +
      // prices[34] +
      // "," +
      // prices[35] +
      // "," +
      // prices[36] +
      // "," +
      // prices[37] +
      // "," +
      // prices[38] +
      // "," +
      // prices[39] +
      // "," +
      // prices[40] +
      // "," +
      // prices[41] +
      // "," +
      // prices[42] +
      // "," +
      // prices[43] +
      // "," +
      // prices[44] +
      // "," +
      // prices[45] +
      // "," +
      // prices[46] +
      // "," +
      // prices[47] +
      // "," +
      // prices[48] +
      // "," +
      // prices[49] +
      // "," +
      // prices[50] +
      // "," +
      // prices[51] +
      // "," +
      // prices[52] +
      // "," +
      // prices[53] +
      // "," +
      // prices[54] +
      // "," +
      // prices[55] +
      // "," +
      // prices[56] +
      // "," +
      // prices[57] +
      // "," +
      // prices[58] +
      // "," +
      // prices[59] +
      // "," +
      // prices[60] +
      // "," +
      // prices[61] +
      // "," +
      // prices[62] +
      // "," +
      // prices[63] +
      // "," +
      // prices[64] +
      // "," +
      // prices[65] +
      // "," +
      // prices[66] +
      // "," +
      // prices[67] +
      // "," +
      // prices[68] +
      // "," +
      // prices[69] +
      // "," +
      // prices[70] +
      // "," +
      // prices[71] +
      // "," +
      // prices[72] +
      // "," +
      // prices[73] +
      // "," +
      // prices[74] +
      // "," +
      // prices[75] +
      // "," +
      // prices[76] +
      // "," +
      // prices[77] +
      // "," +
      // prices[78] +
      // "," +
      // prices[79] +
      // "," +
      // prices[70] +
      // "," +
      // prices[81] +
      // "," +
      // prices[82] +
      // "," +
      // prices[83] +
      // "," +
      // prices[84] +
      // "," +
      // prices[85] +
      // "," +
      // prices[86] +
      // "," +
      // prices[87] +
      // "," +
      // prices[88] +
      // "," +
      // prices[89] +
      // "," +
      // prices[90] +
      // "," +
      // prices[91] +
      // "," +
      // prices[92] +
      // "," +
      // prices[93] +
      // "," +
      // prices[94] +
      // "," +
      // prices[95] +
      // "," +
      // prices[96] +
      // "," +
      // prices[97] +
      // "," +
      // prices[98] +
      // "," +
      // prices[99] +
      // "," +
      "\r\n",
    function (err) {
      if (err) throw err;
    }
  );
};

export default logAll;
