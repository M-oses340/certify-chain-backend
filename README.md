# CertifyChain Backend

This directory contains the backend infrastructure for CertifyChain, including the Node.js API server, Ethereum smart contracts, and blockchain deployment scripts.

## 📁 Directory Structure

```
backend/
├── server/              # Express.js API server
│   └── index.js        # Main server file with API endpoints
├── contracts/          # Solidity smart contracts
│   └── CertificateRegistry.sol
├── scripts/            # Deployment and utility scripts
├── artifacts/          # Compiled smart contracts
├── cache/              # Hardhat cache
├── node_modules/       # Node.js dependencies
├── package.json        # Node.js dependencies and scripts
├── hardhat.config.js   # Hardhat configuration
├── .env                # Environment variables (not in git)
└── .env.example        # Environment variables template
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Ethereum wallet with Sepolia testnet ETH

### Installation

```bash
cd backend
npm install
```

### Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your values:
```env
# Blockchain Configuration
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_private_key_here
CONTRACT_ADDRESS=deployed_contract_address

# Server Configuration
PORT=5000

# IPFS Configuration (Pinata)
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key
```

### Running the Server

**Development:**
```bash
npm run server
```

**Production:**
```bash
npm start
```

Server will run on `http://localhost:5000`

## 📡 API Endpoints

### Issue Certificate
```http
POST /api/issue
Content-Type: multipart/form-data

Body:
- recipientName: string
- courseName: string
- issuerName: string
- certificate: file (PDF)

Response:
{
  "success": true,
  "certificateId": "abc123...",
  "ipfsHash": "QmXXX...",
  "qrCode": "data:image/png;base64,...",
  "verificationUrl": "https://...",
  "transactionHash": "0xabc..."
}
```

### Verify Certificate
```http
GET /api/verify/:certificateId

Response:
{
  "exists": true,
  "isValid": true,
  "ipfsHash": "QmXXX...",
  "issuer": "0x123...",
  "recipientName": "John Doe",
  "courseName": "Blockchain Development",
  "issueDate": "2024-02-19T10:30:00.000Z",
  "ipfsUrl": "https://gateway.pinata.cloud/ipfs/QmXXX..."
}
```

### Revoke Certificate
```http
POST /api/revoke/:certificateId

Response:
{
  "success": true,
  "message": "Certificate revoked successfully",
  "transactionHash": "0xabc..."
}
```

## 🔗 Smart Contract

### CertificateRegistry.sol

Main functions:
- `issueCertificate()` - Issue a new certificate
- `verifyCertificate()` - Verify certificate validity
- `revokeCertificate()` - Revoke a certificate

### Deployment

**Local (Hardhat):**
```bash
npx hardhat node
npx hardhat run scripts/deploy.js --network localhost
```

**Sepolia Testnet:**
```bash
./deploy_to_sepolia.sh
```

## 🗄️ IPFS Storage

The backend uses Pinata for IPFS storage:

1. Sign up at [pinata.cloud](https://pinata.cloud)
2. Get API keys
3. Add to `.env` file
4. Files are automatically uploaded to IPFS

**Gateways:**
- Primary: `https://gateway.pinata.cloud/ipfs/{hash}`
- Fallback: `https://ipfs.io/ipfs/{hash}`

## 🔧 Development

### Install Dependencies
```bash
npm install
```

### Run Tests
```bash
npm test
```

### Compile Contracts
```bash
npx hardhat compile
```

### Deploy Contract
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

## 📦 Dependencies

- **express** - Web framework
- **ethers** - Ethereum library
- **multer** - File upload handling
- **qrcode** - QR code generation
- **axios** - HTTP client
- **form-data** - Multipart form data
- **hardhat** - Ethereum development environment
- **dotenv** - Environment variables

## 🌐 Deployment

### Render.com (Current)
1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically on push

### Railway.app
1. Connect GitHub repository
2. Configure environment variables
3. Deploy

### Heroku
1. Create Heroku app
2. Set config vars
3. Deploy via Git

## 🔐 Security

- Private keys stored in environment variables
- CORS enabled for frontend domains
- Input validation on all endpoints
- Rate limiting recommended for production
- HTTPS required for production

## 📊 Monitoring

- Check Render logs for errors
- Monitor blockchain transactions on Etherscan
- Track IPFS uploads in Pinata dashboard

## 🐛 Troubleshooting

**Server won't start:**
- Check `.env` file exists
- Verify all environment variables are set
- Check port 5000 is available

**Blockchain errors:**
- Ensure wallet has Sepolia ETH
- Verify RPC URL is correct
- Check contract address is deployed

**IPFS errors:**
- Verify Pinata API keys
- Check file size limits
- Try alternative gateway

## 📚 Additional Resources

- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [Pinata Documentation](https://docs.pinata.cloud/)
- [Express.js Documentation](https://expressjs.com/)

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📄 License

MIT License - See LICENSE file for details
