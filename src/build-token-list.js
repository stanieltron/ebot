import fs from "fs";
import { doRequest } from "./utils/request-helper.js"

export const updateTokenList = async () => {
    const unitokens = JSON.parse(await doRequest("https://gateway.ipfs.io/ipns/tokens.uniswap.org"))
    const geckotokens = JSON.parse(await doRequest("https://tokens.coingecko.com/uniswap/all.json"))
    const inchtokens = JSON.parse(await doRequest("http://tokens.1inch.eth.link/"))

    let addressArray = []

    unitokens.tokens.forEach(token => {
        addressArray.push(token.address.toLowerCase())
    })

    geckotokens.tokens.forEach(token => {
        let address = token.address.toLowerCase()
        if (!addressArray.includes(address)) {
            addressArray.push(address)
        }
    })

    inchtokens.tokens.forEach(token => {
        let address = token.address.toLowerCase()
        if (!addressArray.includes(address)) {
            addressArray.push(address)
        }
    })

    fs.writeFile("tokens.json", JSON.stringify(addressArray), function (
      err
    ) {
        if (err) {
            return console.log(err);
        }
        console.log("Token list created");
    });
}

updateTokenList().then(console.log("update funished"))