import BigNumber from "bignumber.js";
import { getBsContract } from "../contracts/tradeContract.js";
import { getBsWallet } from "../wallets.js";
import {
  daiAddress,
  usdcAddress,
  usdtAddress,
  wbtcAddress,
} from "../constants.js";

export const getTradeByIndex = (index) => {
  switch (index) {
    case 0:
      return uniTrade;
    case 1:
      return sushiTrade;
    case 2:
      return balancer2Trade;
    case 3:
      return balancer3Trade;
    case 4:
      return balancer4Trade;
    case 5:
      return balancer5Trade;
    case 6:
      return uniDAITrade;
    case 7:
      return uniUSDCTrade;
    case 8:
      return uniUSDTTrade;
    case 9:
      return uniWBTCTrade;
    case 10:
      return sushiDAITrade;
    case 11:
      return sushiUSDCTrade;
    case 12:
      return sushiUSDTTrade;
    case 13:
      return sushiWBTCTrade;
  }
};

export const uniTrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  console.log("execute back uniTrade");
  console.log(" requiring " + requiredEthAmount);
  return contract.methods
    .backUni(requiredEthAmount, [token2address, token1address])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(400000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const sushiTrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  console.log("execute back sushiTrade");
  console.log(" requiring " + requiredEthAmount);
  return contract.methods
    .backSushi(requiredEthAmount, [token2address, token1address])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(400000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const balancer2Trade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  console.log("execute back balancer2Trade");
  return contract.methods
    .backBalancer2(requiredEthAmount, token2address, new BigNumber(2))
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(400000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const balancer3Trade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backBalancer3(requiredEthAmount, token2address, new BigNumber(3))
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(500000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const balancer4Trade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backBalancer4(requiredEthAmount, token2address, new BigNumber(4))
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(600000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const balancer5Trade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backBalancer5(requiredEthAmount, token2address, new BigNumber(5))
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(700000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const uniDAITrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backUniDAI(requiredEthAmount, [token2address, daiAddress, token1address])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const uniUSDCTrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backUniUSDC(requiredEthAmount, [token2address, usdcAddress, token1address])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const uniUSDTTrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backUniUSDT(requiredEthAmount, [token2address, usdtAddress, token1address])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const uniWBTCTrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backUniWBTC(requiredEthAmount, [token2address, wbtcAddress, token1address])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const sushiDAITrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backSushiDAI(requiredEthAmount, [token2address, daiAddress, token1address])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const sushiUSDCTrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backSushiUSDC(requiredEthAmount, [
      token2address,
      usdcAddress,
      token1address,
    ])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const sushiUSDTTrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backSushiUSDT(requiredEthAmount, [
      token2address,
      usdtAddress,
      token1address,
    ])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};

export const sushiWBTCTrade = (
  requiredEthAmount,
  token2address,
  token1address,
  bsGasPrice
) => {
  let contract = getBsContract();
  let bsWallet = getBsWallet();
  return contract.methods
    .backSushiWBTC(requiredEthAmount, [
      token2address,
      wbtcAddress,
      token1address,
    ])
    .send({
      from: bsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: bsGasPrice,
      value: 0,
    });
};
