const { ethers } = require('ethers');

// Your wallet address
const address = '0x87FDCC25DbBE060Df744cd3a62773d4ea143b575';

// Connect to Sepolia via public RPC
const provider = new ethers.JsonRpcProvider('https://rpc.sepolia.org');

async function checkBalance() {
    try {
        console.log('\n🔍 Checking balance for:', address);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        
        const balance = await provider.getBalance(address);
        const balanceInEth = ethers.formatEther(balance);
        
        console.log('💰 Balance:', balanceInEth, 'Sepolia ETH');
        
        if (parseFloat(balanceInEth) === 0) {
            console.log('\n⚠️  No balance yet!');
            console.log('   You need to get Sepolia ETH from a faucet.');
            console.log('   Try: https://sepolia-faucet.pk910.de/');
        } else if (parseFloat(balanceInEth) < 0.05) {
            console.log('\n⚠️  Low balance!');
            console.log('   You have some ETH but might need more for deployment.');
            console.log('   Recommended: At least 0.05 ETH');
        } else {
            console.log('\n✅ Good balance!');
            console.log('   You have enough ETH to deploy your contract!');
        }
        
        console.log('\n📊 View on Etherscan:');
        console.log('   https://sepolia.etherscan.io/address/' + address);
        console.log('\n');
        
    } catch (error) {
        console.error('❌ Error checking balance:', error.message);
    }
}

checkBalance();
