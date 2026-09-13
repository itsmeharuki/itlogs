require("@nomicfoundation/hardart-toolbox");
// This is a basic Hardhat config for local Besu development
module.exports = {
  solidity: "0.8.24",
  networks: {
    besu: {
      url: "http://127.0.0.1:8545",
      chainId: 9999,
      gas: "auto",
      gasPrice: "auto",
    }
  }
};
