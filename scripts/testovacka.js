// Require express and body-parser
import express from "express";
import bodyParser from "body-parser";
import Web3 from "web3";
import fs from "fs";
//import BigNumber from "big-integer";
import _ from "lodash";
import UniswapRouterABI from "./uniswapRouterABI.js";
import BigNumber from "bignumber.js";

const app = express();
const PORT = 3000;
app.use(bodyParser.json());
var weblocal = new Web3(
  new Web3.providers.HttpProvider("http://localhost:8545")
);
const webSocketProvider = new Web3.providers.WebsocketProvider(
  "ws://localhost:8545"
);
const web3Ws = new Web3(webSocketProvider);
var web3 = new Web3(
  "https://mainnet.infura.io/v3/84d06ccef46c42d9be3806b3c5eeed70"
);

var web31 = new Web3(
  "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);
var web3Test = new Web3(
  "https://ropsten.infura.io/v3/4f953b391a9d45f3b47321b892c1aea6"
);
let password = "bohatier";
let password1 = "zemepan";
// wallet reading from file
let rawdata = fs.readFileSync("wallet.json");
let keystoreArray = JSON.parse(rawdata);

let rawdata1 = fs.readFileSync("walletbs.json");
let keystoreArray1 = JSON.parse(rawdata1);
let mainWallet = web3Test.eth.accounts.wallet.decrypt(keystoreArray, password);
let bsWallet = web3Test.eth.accounts.wallet.decrypt(keystoreArray1, password1);

const routerContract = new web3Test.eth.Contract(
  UniswapRouterABI,
  "0xaaf8c1baa574d2e32f1bebc354ea868c467bd9a7"
);

web3Ws.eth.extend({
  property: "txpool",
  methods: [
    {
      name: "content",
      call: "txpool_content",
    },
    {
      name: "inspect",
      call: "txpool_inspect",
    },
    {
      name: "status",
      call: "txpool_status",
    },
  ],
});

web3Ws.eth
  .debug_traceCall({
    from: "0x3d89d5d838d35117bc83a68f38c00bbb91645800",
    to: "0x7a250d5630b4cf539739df2c5dacb4c659f2488d",
    value: BigNumber(10000000000000000000),
    data:
      "0x7ff36ab500000000000000000000000000000000000000000000000000000008ddd3f02700000000000000000000000000000000000000000000000000000000000000800000000000000000000000003d89d5d838d35117bc83a68f38c00bbb9164580000000000000000000000000000000000000000000000000000000000600431450000000000000000000000000000000000000000000000000000000000000002000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc200000000000000000000000031497f218c005fe3d5ee87e5a33e133a909a7a4b",
  })
  .then(console.log);

// web3Test.eth.sendTransaction({
//   from: bsWallet[0].address,
//   to: mainWallet[0].address,
//   value: BigNumber(10000000000000000),
// });

// routerContract.methods
//   .swapExactETHForTokens(
//     BigNumber(1000000000000000),
//     [
//       "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
//       "0x6b175474e89094c44da98b954eedeac495271d0f",
//     ],
//     "0xD05Cf4071C476CE5Bd719812Ec12AE53b918ef41",
//     BigNumber(1710528372)
//   )
//   .send({
//     from: "0x27fe77F5DE7F9c719946029dBD4d9B7BEfA8957c",
//     gas: BigNumber(200000),
//     gasPrice: BigNumber(100000000),
//     value: BigNumber(10000000000000000),
//   })
//   .once("transactionHash", function (hash) {
//     console.log("MAME HASH 1 " + hash);
//   })
//   .once("receipt", function (blocek) {
//     console.log("MAME BLOCEK 1 ");
//     console.log(blocek);
//   })
//   .once("error", async function (error) {
//     console.log("error 1");
//     console.log(error);
//   });

// routerContract.methods
//   .swapExactETHForTokens(
//     BigNumber(1000000000000000),
//     [
//       "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
//       "0x6b175474e89094c44da98b954eedeac495271d0f",
//     ],
//     "0xD05Cf4071C476CE5Bd719812Ec12AE53b918ef41",
//     BigNumber(1710528372)
//   )
//   .send({
//     from: "0x27fe77F5DE7F9c719946029dBD4d9B7BEfA8957c",
//     gas: BigNumber(200000),
//     gasPrice: BigNumber(1000000000),
//     value: BigNumber(10000000000000000),
//   })
//   .once("transactionHash", function (hash) {
//     console.log("MAME HASH 2 " + hash);
//   })
//   .once("receipt", function (blocek) {
//     console.log("MAME BLOCEK 2 ");
//     console.log(blocek);
//   })
//   .once("error", async function (error) {
//     console.log("error 2");
//     console.log(error);
//   });
