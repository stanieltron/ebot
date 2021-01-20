import {getWeb3Fs, getWeb3Ws} from "./web3api.js";

export const processNodeTransaction = (txHash) => {
  // todo refactor
  const web3Ws = getWeb3Ws();
  const web3Fs = getWeb3Fs();
  if (true) {
    web3Ws.eth.getTransaction(txHash).then(function (tx) {
      if (tx != null && txIncludesTokenOrPool(tx)) {
        web3Fs.eth.getTransactionCount(tx.from).then(function (nonce) {
          logTxToSameToken(tx, nonce);

          if (nonce - tx.nonce < 1) {
            if (
              BigNumber(tx.gasPrice).isGreaterThan(
                BigNumber(maxGassTracked)
              ) &&
              BigNumber(tx.gasPrice).isLessThan(
                BigNumber(maxGassAffordable).div(BigNumber(fsGassUsed))
              )
            ) {
              var diffInGass = 0;
              if (
                BigNumber(tx.gasPrice).isGreaterThan(
                  BigNumber(maxGassTracked).times(BigNumber(1.1))
                )
              ) {
                diffInGass = BigNumber(tx.gasPrice)
                  .plus(BigNumber(3))
                  .minus(BigNumber(maxGassTracked));
                setMaxGassTracked(
                  BigNumber(tx.gasPrice).plus(BigNumber(3))
                );
              } else {
                diffInGass = BigNumber(maxGassTracked)
                  .times(BigNumber(1.101))
                  .decimalPlaces(0)
                  .minus(BigNumber(maxGassTracked));
                setMaxGassTracked(
                  BigNumber(maxGassTracked)
                    .times(BigNumber(1.101))
                    .decimalPlaces(0)
                );
              }
              setFsEthUsed(
                BigNumber(fsEthUsed).plus(
                  BigNumber(diffInGass).times(BigNumber(fsGassUsed))
                )
              );
              //FS MULTIRETRY
              console.log(
                "DO new trade with higher gas of " + maxGassTracked
              );
              // multiRetry(
              //   fsTracked.tradeInFrom,
              //   fsTracked.situation,
              //   fsTracked.mode,
              //   fsTracked.amount,
              //   fsTracked.Kontrakt,
              //   fsTracked.Kontrakt1,
              //   fsTracked.FSwallet,
              //   fsTracked.BSwallet,
              //   fsTracked.token1address,
              //   fsTracked.token2address,
              //   fsTracked.requiredEthAmount,
              //   maxGassTracked,
              //   fsTracked.BSgasPrice,
              //   fsTracked.ethUsed,
              //   fsTracked.maxTries
              // );
            }
          }
        });
      }
    });
  }
}

const txIncludesTokenOrPool = (tx) => {
  return tx.input != null &&
    (tx.input
        .toString()
        .toLowerCase()
        .includes(tokenTracked.toLowerCase().substring(2)) ||
      tx.input
        .toString()
        .toLowerCase()
        .includes(poolTracked.toLowerCase().substring(2)))
}

const logTxToSameToken = (tx, nonce) => {
  const spotDate = new Date();
  const spotTime =
    spotDate.getHours() +
    ":" +
    spotDate.getMinutes() +
    ":" +
    spotDate.getSeconds() +
    ":" +
    spotDate.getMilliseconds();
  console.log(
    spotTime +
    " " +
    tx.hash +
    " " +
    nonce +
    " " +
    tx.nonce +
    " " +
    tx.gasPrice / 1000000000 +
    "     " +
    BigNumber(fsGassUsed) +
    " " +
    BigNumber(maxGassAffordable)
      .div(BigNumber(fsGassUsed))
      .div(BigNumber(1000000000)) +
    " " +
    BigNumber(maxGassTracked).div(BigNumber(1000000000))
  );
}
