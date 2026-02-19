const { ethers } = require('ethers');

// Your private key from .env
const privateKey = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';

// Create wallet from private key
const wallet = new ethers.Wallet(privateKey);

console.log('\n=== Your Wallet Information ===');
console.log('Address:', wallet.address);
console.log('Private Key:', privateKey);
console.log('\nThis is the DEFAULT Hardhat account #0');
console.log('It has ETH on local Hardhat network, but NOT on Sepolia testnet');
console.log('\nTo get Sepolia ETH, visit:');
console.log('https://www.alchemy.com/faucets/ethereum-sepolia');
console.log('and paste your address:', wallet.address);
