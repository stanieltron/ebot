import UniswapRouterABI from "./uniswapRouterABI.js";
import BigNumber from "bignumber.js";
import Web3 from "web3";
import fs from "fs";

var web3 = new Web3(
    "https://mainnet.infura.io/v3/5d2e5548a7984b9e8339d288dff18f91"
);

let password = "bohatier";

let rawdata = fs.readFileSync("wallet.json");
let keystoreArray = JSON.parse(rawdata);
console.log(keystoreArray);
let wallet = web3.eth.accounts.wallet.decrypt(keystoreArray, password);

const routerContract = new web3.eth.Contract(
    UniswapRouterABI,
    "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
);

const actualTime = BigNumber(
    new Date().getTime()
).dividedToIntegerBy(BigNumber(1000));

routerContract.methods
    .swapExactTokensForETHSupportingFeeOnTransferTokens(
        BigNumber("20000000000000000000"),
        BigNumber("43000000000000000"),
        //TODO this is DAI to ETH
        ["0x6b175474e89094c44da98b954eedeac495271d0f", "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2"],
        wallet[0].address,
        BigNumber(actualTime).plus(BigNumber(1000))
    )
    .send({
        from: wallet[0].address,
        gas: BigNumber("150000").times(
            BigNumber(2)
        ),
        gasPrice: BigNumber("12500000000").times(
            BigNumber(2)
        ),
        value: 0,
    })
    .on("transactionHash", function (hash) {
        const time = new Date();
        console.log(
            time.getHours() +
            ":" +
            time.getMinutes() +
            ":" +
            time.getSeconds() +
            ":" +
            time.getMilliseconds() +
            " BS TX PENDING " +
            hash
        );
    })
