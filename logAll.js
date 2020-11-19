import fs from "fs";

const logAll = (
  req,
  token1symbol,
  token2symbol,
  token1Amount_pending,
  token2Amount_pending,
  token1Amount,
  token2Amount,
  totalGas,
  frontRunAmount_min,
  frontRunAmount_bottom,
  frontRunAmount_final,
  frontRunAmount_top,
  frontRunAmount_max,

  profitAfterGas_min,
  profitAfterGas_bottom,
  profitAfterGas_final,
  profitAfterGas_top,
  profitAfterGas_max,
  spotTime,
  tokenAllowed,
  acceptable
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
          "token1symbol" +
          "," +
          "token2symbol" +
          "," +
          "token1Amount_pending" +
          "," +
          "token2Amount_pending" +
          "," +
          "token1Amount" +
          "," +
          "token2Amount" +
          "," +
          "totalGas" +
          "," +
          "frontRunAmount_min" +
          "," +
          "frontRunAmount_bottom" +
          "," +
          "frontRunAmount_final" +
          "," +
          "frontRunAmount_top" +
          "," +
          "frontRunAmount_max" +
          "," +
          "profitAfterGas_min" +
          "," +
          "profitAfterGas_bottom" +
          "," +
          "profitAfterGas_final" +
          "," +
          "profitAfterGas_top" +
          "," +
          "profitAfterGas_max" +
          "," +
          "spotTime" + 
          "," +
          "tokenAllowed" +
          "," +
          "acceptable" +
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
      token1symbol +
      "," +
      token2symbol +
      "," +
      token1Amount_pending +
      "," +
      token2Amount_pending +
      "," +
      token1Amount +
      "," +
      token2Amount +
      "," +
      totalGas +
      "," +
      frontRunAmount_min +
      "," +
      frontRunAmount_bottom +
      "," +
      frontRunAmount_final +
      "," +
      frontRunAmount_top +
      "," +
      frontRunAmount_max +
      "," +
      profitAfterGas_min +
      "," +
      profitAfterGas_bottom +
      "," +
      profitAfterGas_final +
      "," +
      profitAfterGas_top +
      "," +
      profitAfterGas_max +
      "," +
      spotTime + 
      "," +
      tokenAllowed +
      "," +
      acceptable +
      "," +
      "\r\n",
    function (err) {
      if (err) throw err;
    }
  );
};

export default logAll;
