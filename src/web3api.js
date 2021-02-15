import Web3 from "web3";

var web3Ws;
var web3Fs;
var web3Bs;
var web3Http;

export const initApis = () => {
  web3Ws = new Web3("ws://localhost:8545");
  //TODO check if different providers are required
  web3Fs = new Web3(
    "https://mainnet.infura.io/v3/84d06ccef46c42d9be3806b3c5eeed70"
  );
  web3Bs = new Web3(
    "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
  );
  web3Http = new Web3(new Web3.providers.HttpProvider("http://localhost:8545"));
};

export const getWeb3Fs = () => {
  if (web3Fs) {
    return web3Fs;
  } else {
    throw Error("web3 for frontswap is not initialized");
  }
};

export const getWeb3Bs = () => {
  if (web3Bs) {
    return web3Bs;
  } else {
    throw Error("web3 for backswap is not initialized");
  }
};

export const getWeb3Ws = () => {
  if (web3Ws) {
    return web3Ws;
  } else {
    throw Error("web3 for websocket connection is not initialized");
  }
};

export const getWeb3Http = () => {
  if (web3Http) {
    return web3Http;
  } else {
    throw Error("web3 for websocket connection is not initialized");
  }
};
