interface IERC20 {
	event Approval(address indexed owner, address indexed spender, uint value);
	event Transfer(address indexed from, address indexed to, uint value);

	function transfer(address to, uint value) external returns (bool);
	function approve(address spender, uint value) external returns (bool);
	function balanceOf(address owner) external view returns (uint);
}


interface IUniswapV2Router01 {

	function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline)
	external
	payable
	returns (uint[] memory amounts);

	function swapExactTokensForETHSupportingFeeOnTransferTokens(
		uint amountIn,
		uint amountOutMin,
		address[] calldata path,
		address to,
		uint deadline
	) external;

	function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts);

}

interface ILendingPool {
	function flashLoan ( address _receiver, address _reserve, uint256 _amount, bytes calldata _params ) external;
}

contract sender {

		// Mainnet
		address private uniaddress = 0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D;
		address private sushiaddress = 0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F;
		address private weth = 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2;
		address payable private aave = 0x398eC7346DcD622eDc5ae82352F02bE94C62d119;
		address payable private aaveCore = 0x3dfd23A6c5E8BbcFc9581d2E864a68feb6a076d3;
		address private ethAddress = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;

//	// Kovan
//	address private uniaddress = 0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D;
//	address private sushiaddress = 0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D;
//	address private weth = 0xd0A1E359811322d97991E03f863a0C30C2cF029C;
//	address payable private aave = 0x580D4Fdc4BF8f9b5ae2fb9225D584fED4AD5375c;
//	address payable private aaveCore = 0x95D1189Ed88B380E319dF73fF00E479fcc4CFa45;
//	address private ethAddress = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;

	address private token;
	address payable private owner;
	bool private mode;
	IUniswapV2Router01 unirouter = IUniswapV2Router01(uniaddress);
	IUniswapV2Router01 sushirouter = IUniswapV2Router01(sushiaddress);

	constructor() public {
		owner = msg.sender;
	}

	receive() external payable {}

	function svina(uint amount, address _token, bool _mode) external payable {
		token = _token;
		mode = _mode;
		address[] memory path1 = new address[](2);
		path1[0] = weth;
		path1[1] = token;
		uint256 tokenamount = sushirouter.getAmountsOut(amount, path1)[1];
		address[] memory path2 = new address[](2);
		path2[0] = token;
		path2[1] = weth;
		uint256 amountOut = unirouter.getAmountsOut(tokenamount, path2)[1];
		if (amountOut > amount) {
		//flashloan take
			bytes memory params = "";
			ILendingPool lendingPool = ILendingPool(aave);
			lendingPool.flashLoan(address(this), ethAddress, amount, params);
		}
	}

	function executeOperation(
		address _reserve,
		uint256 _amount,
		uint256 _fee,
		bytes calldata _params
	)
	external {

		uint256 deadline = now + 1;
		address[] memory path1 = new address[](2);
		path1[0] = weth;
		path1[1] = token;

		address[] memory path2 = new address[](2);
		path2[0] = token;
		path2[1] = weth;

		if (!mode) {
			sushirouter.swapExactETHForTokens{value:_amount}(0, path1, address(this), deadline);

			uint tokenamount = IERC20(token).balanceOf(address(this));
			IERC20(token).approve(uniaddress, tokenamount);

			unirouter.swapExactTokensForETHSupportingFeeOnTransferTokens(tokenamount, 0, path2, address(this), deadline);
		} else {
			unirouter.swapExactETHForTokens{value:_amount}(0, path1, address(this), deadline);

			uint tokenamount = IERC20(token).balanceOf(address(this));
			IERC20(token).approve(sushiaddress, tokenamount);

			sushirouter.swapExactTokensForETHSupportingFeeOnTransferTokens(tokenamount, 0, path2, address(this), deadline);
		}

		aaveCore.call{value: _amount + _fee}("");
		owner.transfer(address(this).balance);
	}


}