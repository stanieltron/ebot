// Require express and body-parser
import express from "express";
import util from "util";

import bodyParser from "body-parser";
import Web3 from "web3";
import fs from "fs";
//import BigNumber from "big-integer";
import _ from "lodash";

import UniswapTokenPairABI from "./uniswapTokenPairABI.js";

const webSocketProvider = new Web3.providers.WebsocketProvider(
  "ws://localhost:8545"
);
const web3Ws = new Web3(webSocketProvider);

const run = async () => {
  let tokenlist = JSON.parse(fs.readFileSync("uniswap_pair_tokens.json"));

  let tokens = tokenlist.tokens;

  //console.log(tokens);
  const allPairList = [];

  for (let n = 0; n < tokens.length; n++) {
    //console.log(tokens[n].address);
    const tokenPairContract = new web3Ws.eth.Contract(
      UniswapTokenPairABI, // import the contracts's ABI and use it here
      tokens[n].address
    );

    // allPairList[n][0] = tokenPairContract.methods.token0().call();
    // allPairList[n][1] = tokenPairContract.methods.token1().call();

    const t1 = tokenPairContract.methods.token0().call();
    const t2 = tokenPairContract.methods.token1().call();
    // Promise.all([t1, t2]).then(console.log);
    allPairList.push(Promise.all([t1, t2]));
    // Promise.all([t1, t2]).then((res) => {
    //   allPairList.push([res[0].value, res[1].value]);
    // });
  }

  Promise.all(allPairList).then((i) => {
    for (let n = 0; n < i.length; n++) {
      i[n][0] = i[n][0].toLowerCase();
      i[n][1] = i[n][1].toLowerCase();
    }

    const wethAddress = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2".toLowerCase();
    var token2address = "0x6b175474e89094c44da98b954eedeac495271d0f".toLowerCase();

    var tokenPathList = {};
    var wethPairList = [];

    for (let n = 0; n < i.length; n++) {
      if (i[n][0] === wethAddress && i[n][1] !== 1) {
        wethPairList.push(i[n][1]);
      }
      if (i[n][1] === wethAddress && i[n][0] !== 1) {
        wethPairList.push(i[n][0]);
      }
    }
    console.log("unique eth pairs: " + wethPairList.length);
    //loop
    for (let e = 0; e < wethPairList.length; e++) {
      token2address = wethPairList[e];
      tokenPathList[token2address] = [];

      for (let n = 0; n < i.length; n++) {
        if (i[n][0] === token2address && i[n][1] !== wethAddress) {
          if (wethPairList.includes(token2address)) {
            tokenPathList[token2address].push([
              wethAddress,
              i[n][1],
              token2address,
            ]);

            //  console.log(wethAddress + " " + i[n][1] + " " + token2address);
          }
        }
        if (i[n][1] === token2address && i[n][0] !== wethAddress) {
          if (wethPairList.includes(token2address)) {
            tokenPathList[token2address].push([
              wethAddress,
              i[n][0],
              token2address,
            ]);
            //  console.log(wethAddress + " " + i[n][0] + " " + token2address);
          }
        }
      }
      console.log(e + " / " + wethPairList.length);
    }

    let data = JSON.stringify(tokenPathList);
    fs.appendFile("pathlist.json", data, function (err) {
      if (err) throw err;
    });
  });
};

run();
