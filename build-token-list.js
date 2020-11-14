import fs from "fs";
import unitokens from "./tokenlists/unitokens.js"
import geckotokens from "./tokenlists/geckotokens.js"
import inchtokens from "./tokenlists/inchtokens.js"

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