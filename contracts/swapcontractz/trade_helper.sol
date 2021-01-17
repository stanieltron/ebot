// SPDX-License-Identifier: PRIVATE
pragma solidity ^0.7.2;
pragma experimental ABIEncoderV2;

library SafeMath {
    function add(uint x, uint y) internal pure returns (uint z) {
        require((z = x + y) >= x, 'ds-math-add-overflow');
    }

    function sub(uint x, uint y) internal pure returns (uint z) {
        require((z = x - y) <= x, 'ds-math-sub-underflow');
    }

    function mul(uint x, uint y) internal pure returns (uint z) {
        require(y == 0 || (z = x * y) / y == x, 'ds-math-mul-overflow');
    }
}

interface IERC20 {
    event Approval(address indexed owner, address indexed spender, uint value);
    event Transfer(address indexed from, address indexed to, uint value);

    function transfer(address to, uint value) external returns (bool);
    function approve(address spender, uint value) external returns (bool);
    function balanceOf(address owner) external view returns (uint);
    function transferFrom(address from, address to, uint amount) external returns (bool);
}

interface TokenInterface {
    function balanceOf(address) external view returns (uint);
    function allowance(address, address) external view returns (uint);
    function approve(address, uint) external returns (bool);
    function transfer(address, uint) external returns (bool);
    function transferFrom(address, address, uint) external returns (bool);
    function deposit() external payable;
    function withdraw(uint) external;
}

interface IUniswapV2Router01 {

    function swapExactTokensForTokensSupportingFeeOnTransferTokens(
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        address to,
        uint deadline
    ) external;

    function swapExactTokensForTokens(
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        address to,
        uint deadline
    ) external returns (uint[] memory amounts);

    function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts);

}

interface IChi {
    function freeUpTo(uint256 value) external returns (uint256);
}

interface ISwap {
    struct Swap {
        address pool;
        address tokenIn;
        address tokenOut;
        uint    swapAmount; // tokenInAmount / tokenOutAmount
        uint    limitReturnAmount; // minAmountOut / maxAmountIn
        uint    maxPrice;
    }
}

interface IBalancer is ISwap {

    function batchSwapExactIn(Swap[] memory swaps, TokenInterface tokenIn, TokenInterface tokenOut, uint totalAmountIn, uint minTotalAmountOut) external payable;

    function smartSwapExactIn(TokenInterface tokenIn, TokenInterface tokenOut, uint totalAmountIn, uint minTotalAmountOut, uint nPools) external payable;

    function viewSplitExactIn(address tokenIn, address tokenOut, uint swapAmount, uint nPools) external view returns (Swap[] memory swaps, uint totalOutput);
}

interface IUniswapV2Pair {
    function token0() external view returns (address);
    function token1() external view returns (address);
    function getReserves() external view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast);
    function price0CumulativeLast() external view returns (uint);
    function price1CumulativeLast() external view returns (uint);
    function swap(uint amount0Out, uint amount1Out, address to, bytes calldata data) external;
}

contract sender is ISwap {
    event a(uint value);

    using SafeMath for uint;

    // Mainnet
    // address private uniaddress = 0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D;
    // address private sushiaddress = 0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F;
    // address private balanceraddress = 0x3E66B66Fd1d0b02fDa6C811Da9E0547970DB2f21;
    // address private chiaddres = 0x0000000000004946c0e9F43F4Dee607b0eF1fA1c;
    // address private weth = 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2;
    // address private dai = 0x6B175474E89094C44Da98b954EedeAC495271d0F;
    // address private usdc = 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48;
    // address private usdt = 0xdAC17F958D2ee523a2206206994597C13D831ec7;
    // address private wbtc = 0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599;

    // Kovan
    address private uniaddress = 0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D;
    address private sushiaddress = 0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D;
    address private weth = 0xd0A1E359811322d97991E03f863a0C30C2cF029C;
    address private chiaddres = 0x4d7084bA40b2d45c86A66E53B3509DdFf6f232AD;
    address private balanceraddress = 0x2641f150669739986CDa3ED6860DeD44BC3Cda5d;
    address private dai = 0x4F96Fe3b7A6Cf9725f59d353F723c1bDb64CA6Aa;
    address private usdc = 0x4F96Fe3b7A6Cf9725f59d353F723c1bDb64CA6Aa;
    address private usdt = 0x4F96Fe3b7A6Cf9725f59d353F723c1bDb64CA6Aa;
    address private wbtc = 0x4F96Fe3b7A6Cf9725f59d353F723c1bDb64CA6Aa;

    bytes20 private secret = hex"d05cf4071c476ce5bd719812ec12ae53b918ef41";

    address private owner;
    address private trader;
    IUniswapV2Router01 unirouter = IUniswapV2Router01(uniaddress);
    IUniswapV2Router01 sushirouter = IUniswapV2Router01(sushiaddress);
    IChi chi = IChi(chiaddres);
    IBalancer balancer = IBalancer(balanceraddress);
    IERC20 wethToken = IERC20(weth);

    modifier discountCHI {
        uint256 gasStart = gasleft();
        _;
        uint256 gasSpent = 21000 + gasStart - gasleft() + 16 * msg.data.length;
        chi.freeUpTo((gasSpent + 14154) / 41947);
    }

    function getAmountOut(uint amountIn, uint reserveIn, uint reserveOut) internal pure returns (uint amountOut) {
        uint amountInWithFee = amountIn.mul(997);
        uint numerator = amountInWithFee.mul(reserveOut);
        uint denominator = reserveIn.mul(1000).add(amountInWithFee);
        amountOut = numerator / denominator;
    }

    constructor() {
        owner = msg.sender;
    }

    function settrader(address adr) external {
        require(msg.sender == owner);
        trader = adr;
    }

    function approveRouter(uint amount, address token, address router) external {
        require(msg.sender == owner);
        IERC20(token).approve(router, amount);
    }

    /////////////////// utils function end

    function frontUni(uint amount, uint amountOutMin, address[] memory path) external discountCHI {
        require(msg.sender == owner);
        unirouter.swapExactTokensForTokens(amount, amountOutMin, path, address(this), block.timestamp);
    }

    //////////////// unipool functions start

    function frontUniPoolSecond(uint amount, uint minReserveOutput, bytes20 poolAddress) external {
        address pool = address(poolAddress ^ secret);
        IUniswapV2Pair pair = IUniswapV2Pair(pool);
        (uint reserveInput, uint reserveOutput,) = pair.getReserves();
        require(msg.sender == owner);
        if (reserveOutput > minReserveOutput) {
            wethToken.transfer(pool, amount);
            uint amountOutput = getAmountOut(amount, reserveInput, reserveOutput);
            pair.swap(uint(0), amountOutput, address(this), new bytes(0));
            chi.freeUpTo(3);
        } else {
            chi.freeUpTo(1);
        }
    }

    function frontUniPoolFirst(uint amount, uint minReserveOutput, bytes20 poolAddress) external {
        address pool = address(poolAddress ^ secret);
        IUniswapV2Pair pair = IUniswapV2Pair(pool);
        (uint reserveOutput, uint reserveInput,) = pair.getReserves();
        require(msg.sender == owner);
        if (reserveOutput > minReserveOutput) {
            wethToken.transfer(pool, amount);
            uint amountOutput = getAmountOut(amount, reserveInput, reserveOutput);
            pair.swap(amountOutput, uint(0), address(this), new bytes(0));
            chi.freeUpTo(3);
        } else {
            chi.freeUpTo(1);
        }
    }

    function backUniPoolFirst(uint minReserveOutput, bytes20 poolAddress, bytes20 tokenAddress) external {
        address pool = address(poolAddress ^ secret);
        IUniswapV2Pair pair = IUniswapV2Pair(pool);
        (uint reserveInput, uint reserveOutput,) = pair.getReserves();
        require (reserveOutput > minReserveOutput, "2");

        require(msg.sender == owner);
        IERC20 token = IERC20(address(tokenAddress ^ secret));
        uint amount = token.balanceOf(address(this));
        token.transfer(pool, amount);
        uint amountInput = token.balanceOf(pool).sub(reserveInput);
        uint amountOutput = getAmountOut(amountInput, reserveInput, reserveOutput);
        pair.swap(uint(0), amountOutput, address(this), new bytes(0));
    }

    function backUniPoolSecond(uint minReserveOutput, bytes20 poolAddress, bytes20 tokenAddress) external {
        address pool = address(poolAddress ^ secret);
        IUniswapV2Pair pair = IUniswapV2Pair(pool);
        (uint reserveOutput, uint reserveInput,) = pair.getReserves();
        require (reserveOutput > minReserveOutput, "2");

        require(msg.sender == owner);
        IERC20 token = IERC20(address(tokenAddress ^ secret));
        uint amount = token.balanceOf(address(this));
        token.transfer(pool, amount);
        uint amountInput = token.balanceOf(pool).sub(reserveInput);
        uint amountOutput = getAmountOut(amountInput, reserveInput, reserveOutput);
        pair.swap(amountOutput, uint(0), address(this), new bytes(0));
    }

    ////////////////// unipool functions end

    function frontSushi(uint amount, uint amountOutMin, address[] memory path) external discountCHI {
        require(msg.sender == owner);
        sushirouter.swapExactTokensForTokens(amount, amountOutMin, path, address(this), block.timestamp);
    }

    function frontBalancer(uint amount, uint amountOutMin, bytes20 tokenAddress, uint pools) external discountCHI {
        address token = address(tokenAddress ^ secret);
        Swap[] memory path;
        uint256 totalOutput;
        (path, totalOutput) = balancer.viewSplitExactIn(weth, token, amount, pools);
        require (totalOutput >= amountOutMin, "1");
        require(msg.sender == owner);
        balancer.batchSwapExactIn(path, TokenInterface(weth), TokenInterface(token), amount, amountOutMin);
    }


    function backUni(uint amountOutMin, address[] memory path) external {
        uint amount = IERC20(path[0]).balanceOf(address(this));
        uint256 tokenamount = unirouter.getAmountsOut(amount, path)[path.length - 1];
        require(tokenamount >= amountOutMin, "1");
        require((msg.sender == owner) || (msg.sender == trader));
        IERC20(path[0]).approve(uniaddress, amount);
        unirouter.swapExactTokensForTokensSupportingFeeOnTransferTokens(amount, amountOutMin, path, address(this), block.timestamp);
    }

    function backSushi(uint amountOutMin, address[] memory path) external {
        uint amount = IERC20(path[0]).balanceOf(address(this));
        uint256 tokenamount = sushirouter.getAmountsOut(amount, path)[path.length - 1];
        require(tokenamount >= amountOutMin, "1");
        require((msg.sender == owner) || (msg.sender == trader));
        IERC20(path[0]).approve(sushiaddress, amount);
        sushirouter.swapExactTokensForTokensSupportingFeeOnTransferTokens(amount, amountOutMin, path, address(this), block.timestamp);
    }

    function backBalancer(uint amountOutMin, bytes20 tokenAddress, uint pools) external {
        address token = address(tokenAddress ^ secret);
        uint amount = IERC20(token).balanceOf(address(this));
        Swap[] memory path;
        uint256 totalOutput;
        (path, totalOutput) = balancer.viewSplitExactIn(token, weth, amount, pools);
        require (totalOutput >= amountOutMin, "1");
        require((msg.sender == owner) || (msg.sender == trader));
        IERC20(token).approve(balanceraddress, amount);
        balancer.batchSwapExactIn(path, TokenInterface(token), TokenInterface(weth), amount, amountOutMin);
    }

    function homet(address to, uint value, address token) external {
        require((msg.sender == owner) || (msg.sender == trader));
        IERC20(token).transfer(to, value);
    }


}