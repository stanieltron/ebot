import Web3 from "web3";
import fs from "fs";
import lineReader from "line-reader";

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

const wethContract = new web3.eth.Contract(ERC20ABI, wethAddress);
const wethContracttest = new weblocal.eth.Contract(ERC20ABI, wethAddress);

/////////////////////
// wallet file password
let password = "bohatier";
let password1 = "zemepan";
// wallet reading from file
let rawdata = fs.readFileSync("wallet.json");
let keystoreArray = JSON.parse(rawdata);

let rawdata1 = fs.readFileSync("walletbs.json");
let keystoreArray1 = JSON.parse(rawdata1);
let mainWallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password);
let bsWallet = web31.eth.accounts.wallet.decrypt(keystoreArray1, password1);

/////////////////////

var approvedList = {};
lineReader.eachLine("approvals.txt", function (line) {
  approvedList[line] = "1";
});
let allowedTokens = JSON.parse(fs.readFileSync("tokens.json"));

const KONTRAKTADRESA = "0x8F7cd86e399194972783f5b022FF25AAA4899780";

const Kontrakt = new web3.eth.Contract(tradehelperABI, KONTRAKTADRESA);
const Kontrakt1 = new web31.eth.Contract(tradehelperABI, KONTRAKTADRESA);

wethContract.methods
  .balanceOf(KONTRAKTADRESA)
  .call()
  .then((wethOnContract) => {
    setEthStatus(BigNumber(wethOnContract));
  });

weblocal.eth.extend({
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