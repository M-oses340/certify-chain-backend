const { ethers } = require('ethers');

// Create a completely new random wallet
const wallet = ethers.Wallet.createRandom();

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║          🎉 YOUR NEW WALLET CREATED!                      ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

console.log('📍 Wallet Address:');
console.log(wallet.address);
console.log('\n🔑 Private Key:');
console.log(wallet.privateKey);

console.log('\n⚠️  IMPORTANT - SAVE THESE SECURELY!');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('1. This is a BRAND NEW wallet - unique to you');
console.log('2. Save the private key somewhere safe');
console.log('3. Never share your private key with anyone');
console.log('4. This wallet has NO ETH yet - you need to get some from faucet');
console.log('\n📋 NEXT STEPS:');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('1. Copy your wallet address above');
console.log('2. Visit: https://www.infura.io/faucet/sepolia');
console.log('3. Paste your address and get FREE Sepolia ETH');
console.log('4. I will update your .env file with this new wallet\n');

// Save to a file for reference
const fs = require('fs');
const walletInfo = `
NEW WALLET INFORMATION
======================
Created: ${new Date().toISOString()}

Address: ${wallet.address}
Private Key: ${wallet.privateKey}

⚠️ KEEP THIS FILE SECURE AND PRIVATE!
`;

fs.writeFileSync('NEW_WALLET_INFO.txt', walletInfo);
console.log('✅ Wallet info saved to: NEW_WALLET_INFO.txt\n');

