export const subscribePendingTx = async () => {
  const web3ws = getWeb3Ws();
  web3Ws.eth.subscribe("pendingTransactions", function (error, result) {
    if (error) console.log(error);
  }).on("data", function (transaction) {
    try {
      processNodeTransaction(transaction);
    } catch (error) {
      console.log(error);
    }
  });
}