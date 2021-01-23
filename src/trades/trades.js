import BigNumber from "bignumber.js";

export const uniTrade = () => {
  if (mode === 1) {
    console.log("execute FRONT uniTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontUni(amount, requiredEthAmount, [token1address, token2address])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(200000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    console.log("execute back uniTrade");
    console.log(" requiring " + requiredEthAmount);
    return Kontrakt1.methods
      .backUni(requiredEthAmount, [token2address, token1address])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(200000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const sushiTrade = () => {
  if (mode === 1) {
    console.log("execute front sushiTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontSushi(amount, requiredEthAmount, [token1address, token2address])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(200000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    console.log("execute back sushiTrade");
    console.log(" requiring " + requiredEthAmount);
    return Kontrakt1.methods
      .backSushi(requiredEthAmount, [token2address, token1address])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(200000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const balancer2Trade = () => {
  if (mode === 1) {
    console.log("execute front balancer2Trade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontBalancer2(amount, requiredEthAmount, token2address, BigNumber(2))
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(400000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    console.log("execute back balancer2Trade");
    return Kontrakt1.methods
      .backBalancer2(requiredEthAmount, token2address, BigNumber(2))
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(400000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const balancer3Trade = () => {
  if (mode === 1) {
    console.log("execute front balancer3Trade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontBalancer3(amount, requiredEthAmount, token2address, BigNumber(3))
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(500000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backBalancer3(requiredEthAmount, token2address, BigNumber(3))
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(500000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const balancer4Trade = () => {
  if (mode === 1) {
    console.log("execute front balancer4Trade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontBalancer4(amount, requiredEthAmount, token2address, BigNumber(4))
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(600000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backBalancer4(requiredEthAmount, token2address, BigNumber(4))
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(600000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const balancer5Trade = () => {
  if (mode === 1) {
    console.log("execute front balancer5Trade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontBalancer5(amount, requiredEthAmount, token2address, BigNumber(5))
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(700000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backBalancer5(requiredEthAmount, token2address, BigNumber(5))
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(700000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const uniDAITrade = () => {
  if (mode === 1) {
    console.log("execute front uniDAITrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontUniDAI(amount, requiredEthAmount, [
        token1address,
        daiAddress,
        token2address,
      ])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backUniDAI(requiredEthAmount, [
        token2address,
        daiAddress,
        token1address,
      ])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const uniUSDCTrade = () => {
  if (mode === 1) {
    console.log("execute front uniUSDCTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontUniUSDC(amount, requiredEthAmount, [
        token1address,
        usdcAddress,
        token2address,
      ])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backUniUSDC(requiredEthAmount, [
        token2address,
        usdcAddress,
        token1address,
      ])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const uniUSDTTrade = () => {
  if (mode === 1) {
    console.log("execute front uniUSDTTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontUniUSDT(amount, requiredEthAmount, [
        token1address,
        usdtAddress,
        token2address,
      ])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backUniUSDT(requiredEthAmount, [
        token2address,
        usdtAddress,
        token1address,
      ])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const uniWBTCTrade = () => {
  if (mode === 1) {
    console.log("execute front uniDAITrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontUniWBTC(amount, requiredEthAmount, [
        token1address,
        wbtcAddress,
        token2address,
      ])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backUniWBTC(requiredEthAmount, [
        token2address,
        wbtcAddress,
        token1address,
      ])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const sushiDAITrade = () => {
  if (mode === 1) {
    console.log("execute front uniDAITrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontSushiDAI(amount, requiredEthAmount, [
        token1address,
        daiAddress,
        token2address,
      ])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backSushiDAI(requiredEthAmount, [
        token2address,
        daiAddress,
        token1address,
      ])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const sushiUSDCTrade = () => {
  if (mode === 1) {
    console.log("execute front sushiUSDCTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontSushiUSDC(amount, requiredEthAmount, [
        token1address,
        usdcAddress,
        token2address,
      ])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backSushiUSDC(requiredEthAmount, [
        token2address,
        usdcAddress,
        token1address,
      ])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const sushiUSDTTrade = () => {
  if (mode === 1) {
    console.log("execute front sushiUSDtTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontSushiUSDT(amount, requiredEthAmount, [
        token1address,
        usdtAddress,
        token2address,
      ])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backSushiUSDT(requiredEthAmount, [
        token2address,
        usdtAddress,
        token1address,
      ])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};

export const sushiWBTCTrade = () => {
  if (mode === 1) {
    console.log("execute front sushiWBTCTrade");
    console.log("using " + amount + " requiring " + requiredEthAmount);
    return Kontrakt.methods
      .frontSushiWBTC(amount, requiredEthAmount, [
        token1address,
        wbtcAddress,
        token2address,
      ])
      .send({
        from: BSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: FSgasPrice,
        value: 0,
      });
  } else {
    return Kontrakt1.methods
      .backSushiWBTC(requiredEthAmount, [
        token2address,
        wbtcAddress,
        token1address,
      ])
      .send({
        from: FSwallet[0].address,
        gas: BigNumber(300000),
        gasPrice: BSgasPrice,
        value: 0,
      });
  }
};