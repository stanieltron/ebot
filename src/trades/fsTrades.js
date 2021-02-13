import BigNumber from "bignumber.js";
import {getFsContract} from "../contracts/tradeContract.js";
import {getFsWallet} from "../wallets.js";
import {daiAddress, usdcAddress, usdtAddress, wbtcAddress} from "../constants.js";
import {getSushiContract} from "../contracts/sushiContract";
import {getBalancerContract} from "../contracts/balancerContract";
import {getUniContract} from "../contracts/uniContract";

export const getTradeByIndex = (index) => {
  switch (index) {
    case 0: return uni.trade;
    case 1: return sushi.trade;
    case 2: return balancer2.trade;
    case 3: return balancer3.trade;
    case 4: return balancer4.trade;
    case 5: return balancer5.trade;
    case 6: return uniDAI.trade;
    case 7: return uniUSDC.trade;
    case 8: return uniUSDT.trade;
    case 9: return uniWBTC.trade;
    case 10: return sushiDAI.trade;
    case 11: return sushiUSDC.trade;
    case 12: return sushiUSDT.trade;
  }
}

export const uni = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute FRONT uniTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontUni(amount, requiredEthAmount, [token1address, token2address])
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(200000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getUniContract().methods
      .getAmountsOut(amount, [token1address, token2address])
      .call()
  }
}

export const sushi = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front sushiTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontSushi(amount, requiredEthAmount, [token1address, token2address])
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(200000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getSushiContract().methods
      .getAmountsOut(
        amount,
        [token1address, token2address]
      )
      .call();
  }
}

export const balancer2 = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front balancer2Trade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontBalancer2(amount, requiredEthAmount, token2address, new BigNumber(2))
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(400000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getBalancerContract().methods
      .viewSplitExactIn(
        token1address,
        token2address,
        amount.minus(fsGasPrice.times(150000)),
        "2"
      )
      .call();
  }
};

export const balancer3 = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front balancer3Trade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontBalancer3(amount, requiredEthAmount, token2address, new BigNumber(3))
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(500000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getBalancerContract().methods
      .viewSplitExactIn(
        token1address,
        token2address,
        amount.minus(fsGasPrice.times(250000)),
        "3"
      )
      .call();
  }
};

export const balancer4 = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front balancer4Trade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontBalancer4(amount, requiredEthAmount, token2address, new BigNumber(4))
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(600000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getBalancerContract().methods
      .viewSplitExactIn(
        token1address,
        token2address,
        amount.minus(fsGasPrice.times(350000)),
        "4"
      )
      .call();
  }
}

export const balancer5 = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front balancer5Trade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontBalancer5(amount, requiredEthAmount, token2address, new BigNumber(5))
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(700000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    getBalancerContract().methods
      .viewSplitExactIn(
        token1address,
        token2address,
        amount.minus(fsGasPrice.times(450000)),
        "5"
      )
      .call();
  }
}

export const uniDAI = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front uniDAITrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontUniDAI(amount, requiredEthAmount, [
        token1address,
        daiAddress,
        token2address,
      ])
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(300000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getUniContract().methods
      .getAmountsOut(
        amount.minus(fsGasPrice.times(150000)),
        [
          token1address,
          daiAddress,
          token2address,
        ]
      )
      .call();
  }
};

export const uniUSDC = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front uniUSDCTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontUniUSDC(amount, requiredEthAmount, [
        token1address,
        usdcAddress,
        token2address,
      ])
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(300000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getUniContract().methods
      .getAmountsOut(
        amount.minus(fsGasPrice.times(150000)),
        [
          token1address,
          usdcAddress,
          token2address,
        ]
      )
      .call();
  }
};

export const uniUSDT = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front uniUSDTTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontUniUSDT(amount, requiredEthAmount, [
        token1address,
        usdtAddress,
        token2address,
      ])
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(300000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    getUniContract().methods
      .getAmountsOut(
        amount.minus(fsGasPrice.times(150000)),
        [
          token1address,
          usdtAddress,
          token2address,
        ]
      )
      .call();
  }
};

export const uniWBTC = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front uniDAITrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontUniWBTC(amount, requiredEthAmount, [
        token1address,
        wbtcAddress,
        token2address,
      ])
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(300000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getUniContract().methods
      .getAmountsOut(
        amount.minus(fsGasPrice.times(150000)),
        [
          token1address,
          wbtcAddress,
          token2address,
        ]
      )
      .call();
  }
};

export const sushiDAI = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front uniDAITrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontSushiDAI(amount, requiredEthAmount, [
        token1address,
        daiAddress,
        token2address,
      ])
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(300000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getSushiContract().methods
      .getAmountsOut(
        amount.minus(fsGasPrice.times(150000)),
        [
          token1address,
          daiAddress,
          token2address,
        ]
      )
      .call()
  }
};

export const sushiUSDC = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front sushiUSDCTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontSushiUSDC(amount, requiredEthAmount, [
        token1address,
        usdcAddress,
        token2address,
      ])
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(300000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getSushiContract().methods
      .getAmountsOut(
        amount.minus(fsGasPrice.times(150000)),
        [
          token1address,
          usdcAddress,
          token2address,
        ]
      )
      .call();
  }
};

export const sushiUSDT = {
  trade: (amount, requiredEthAmount, token1address, token2address, fsGasPrice) => {
    let contract = getFsContract();
    let fsWallet = getFsWallet();
    console.log("execute front sushiUSDtTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return contract.methods
      .frontSushiUSDT(amount, requiredEthAmount, [
        token1address,
        usdtAddress,
        token2address,
      ])
      .send({
        from: fsWallet[0].address,
        gas: new BigNumber(300000),
        gasPrice: fsGasPrice,
        value: 0,
      });
  },
  amount: (amount, token1address, token2address, fsGasPrice) => {
    return getSushiContract().methods
      .getAmountsOut(
        amount.minus(fsGasPrice.times(150000)),
        [
          token1address,
          usdtAddress,
          token2address,
        ]
      )
      .call();
  }
};
