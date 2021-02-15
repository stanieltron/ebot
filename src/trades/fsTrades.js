import BigNumber from "bignumber.js";
import { getFsContract } from "../contracts/tradeContract.js";
import { getFsWallet } from "../wallets.js";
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
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute FRONT uniTrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontUni(amount, requiredEthAmount, [token1address, token2address])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(250000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const sushiTrade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front sushiTrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontSushi(amount, requiredEthAmount, [token1address, token2address])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(250000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const balancer2Trade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front balancer2Trade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontBalancer2(amount, requiredEthAmount, token2address, new BigNumber(2))
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(400000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const balancer3Trade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front balancer3Trade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontBalancer3(amount, requiredEthAmount, token2address, new BigNumber(3))
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(500000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const balancer4Trade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front balancer4Trade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontBalancer4(amount, requiredEthAmount, token2address, new BigNumber(4))
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(600000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const balancer5Trade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front balancer5Trade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontBalancer5(amount, requiredEthAmount, token2address, new BigNumber(5))
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(700000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const uniDAITrade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front uniDAITrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontUniDAI(amount, requiredEthAmount, [
      token1address,
      daiAddress,
      token2address,
    ])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const uniUSDCTrade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front uniUSDCTrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontUniUSDC(amount, requiredEthAmount, [
      token1address,
      usdcAddress,
      token2address,
    ])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const uniUSDTTrade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front uniUSDTTrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontUniUSDT(amount, requiredEthAmount, [
      token1address,
      usdtAddress,
      token2address,
    ])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const uniWBTCTrade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front uniDAITrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontUniWBTC(amount, requiredEthAmount, [
      token1address,
      wbtcAddress,
      token2address,
    ])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const sushiDAITrade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front uniDAITrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontSushiDAI(amount, requiredEthAmount, [
      token1address,
      daiAddress,
      token2address,
    ])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const sushiUSDCTrade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front sushiUSDCTrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontSushiUSDC(amount, requiredEthAmount, [
      token1address,
      usdcAddress,
      token2address,
    ])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const sushiUSDTTrade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front sushiUSDtTrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontSushiUSDT(amount, requiredEthAmount, [
      token1address,
      usdtAddress,
      token2address,
    ])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};

export const sushiWBTCTrade = (
  amount,
  requiredEthAmount,
  token1address,
  token2address,
  fsGasPrice
) => {
  let contract = getFsContract();
  let fsWallet = getFsWallet();
  console.log("execute front sushiWBTCTrade");
  console.log("using " + amount + " requiring " + requiredEthAmount);
  return contract.methods
    .frontSushiWBTC(amount, requiredEthAmount, [
      token1address,
      wbtcAddress,
      token2address,
    ])
    .send({
      from: fsWallet[0].address,
      gas: new BigNumber(300000),
      gasPrice: fsGasPrice,
      value: 0,
    });
};
