#!/bin/bash

echo "🚀 Deploying CertifyChain to Sepolia Testnet..."
echo "================================================"
echo ""

# Navigate to backend directory
cd ~/StudioProjects/certify-chain-restructured/backend

echo "📍 Current directory: $(pwd)"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    exit 1
fi

echo "✅ .env file found"
echo ""

# Check Sepolia configuration
echo "🔍 Checking Sepolia configuration..."
if grep -q "SEPOLIA_RPC_URL=https://sepolia.infura.io" .env; then
    echo "✅ Sepolia RPC URL configured"
else
    echo "❌ Sepolia RPC URL not configured"
    exit 1
fi

if grep -q "SEPOLIA_PRIVATE_KEY=0x" .env; then
    echo "✅ Sepolia Private Key configured"
else
    echo "❌ Sepolia Private Key not configured"
    exit 1
fi

echo ""
echo "🔨 Deploying smart contract to Sepolia..."
echo ""

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SUCCESS! Contract deployed to Sepolia!"
    echo ""
    echo "📋 NEXT STEPS:"
    echo "1. Copy the contract address from above"
    echo "2. Update SEPOLIA_CONTRACT_ADDRESS in .env file"
    echo "3. Deploy backend to Railway"
    echo ""
else
    echo ""
    echo "❌ Deployment failed. Check the error above."
    echo ""
fi
