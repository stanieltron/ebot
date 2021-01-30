// This file handles gas prices from ethgasstation
// To get gas prices, use getPrices()

import request from "request";
import BigNumber from "bignumber.js";

var prices = {
  standardPrice: new BigNumber(35000000000),
  fastPrice: new BigNumber(52000000000),
  traderPrice: new BigNumber(60000000000),
  maxGasPrice: new BigNumber(301000000000),
};

export const getPrices = () => {
  return prices;
}

export const subscribePrices = async () => {
  request(
    "https://ethgasstation.info/api/ethgasAPI.json?api-key=84b98250bfde474aa13a4b54faf73d21352c33d8885980b66b29f16f1f0f",
    (err, res, body) => {
      if (err) {
        return console.log(err);
      }
      let bodyJson = JSON.parse(body);
      const fastest = bodyJson.fastest / 10;
      const fast = bodyJson.fast / 10;
      const lowest = (bodyJson.safeLow + bodyJson.average) / 20;
      const max = fast * 10;
      prices.standardPrice = BigNumber(lowest).times(BigNumber(1000000000));
      prices.fastPrice = BigNumber(fast).times(BigNumber(1000000000));
      prices.traderPrice = BigNumber(fastest).times(BigNumber(1000000000));
      prices.maxGasPrice = BigNumber(max).times(BigNumber(1000000000));
    }
  );
  setTimeout(() => {
    subscribePrices();
  }, 60000);
};