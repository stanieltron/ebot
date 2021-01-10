import Web3 from "web3";

var web3 = new Web3(
  "wss://nethermind.mangata.finance/9bd44e6e-ad36-4949-9785-8d8cd95394a9/"
);

// var connected = web3.isConnected()
// print(connected)

web3.eth.getNodeInfo().then(console.log);

// try {
//   // const Web3 = require('web3')
//   const web3 = new Web3('wss://nethermind.mangata.finance/9bd44e6e-ad36-4949-9785-8d8cd95394a9/')
//   web3.eth
//     .getBlockNumber()
//     // .getClientVersion()
//     .then(console.log)
//     .catch((err) => {
//       console.error(err)
//     })
// } catch (err) {
//   console.error(err)
// }

// console.log('im here')
// const web3 = new Web3('wss://nethermind.mangata.finance/9bd44e6e-ad36-4949-9785-8d8cd95394a9/')
// console.log('created ws connection')
// var subscription = web3.eth.subscribe('syncing', function(error, sync){
//   if (!error)
//     console.log(sync);
//   console.log(error)
// })
//   .on("data", function(sync){
//     // show some syncing stats
//     console.log('sync data ' + sync)
//   })
//   .on("changed", function(isSyncing){
//     if(isSyncing) {
//       console.log('syncing now')
//       // stop app operation
//     } else {
//       // regain app operation
//       console.log('not syncing now')
//     }
//   });
