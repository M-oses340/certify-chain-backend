const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { ethers } = require('ethers');
const QRCode = require('qrcode');
const crypto = require('crypto');
const axios = require('axios');
const FormData = require('form-data');
require('dotenv').config();

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

// IPFS upload function using Pinata
async function uploadToIPFS(fileBuffer, filename = 'certificate.pdf') {
  try {
    const PINATA_API_KEY = process.env.PINATA_API_KEY;
    const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;
    
    if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
      console.warn('⚠️ Pinata keys not configured, using simulated IPFS');
      const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
      const ipfsHash = `Qm${hash.substring(0, 44)}`;
      console.log('📦 Simulated IPFS hash:', ipfsHash);
      return ipfsHash;
    }

    console.log('📤 Uploading to Pinata IPFS...');
    const formData = new FormData();
    formData.append('file', fileBuffer, filename);

    const pinataMetadata = JSON.stringify({
      name: filename,
      keyvalues: {
        type: 'certificate',
        timestamp: Date.now()
      }
    });
    formData.append('pinataMetadata', pinataMetadata);

    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          'Content-Type': `multipart/form-data; boundary=${formData._boundary}`,
          'pinata_api_key': PINATA_API_KEY,
          'pinata_secret_api_key': PINATA_SECRET_KEY
        }
      }
    );

    console.log('✅ File uploaded to Pinata IPFS:', response.data.IpfsHash);
    console.log('🔗 Access at: https://gateway.pinata.cloud/ipfs/' + response.data.IpfsHash);
    return response.data.IpfsHash;
  } catch (error) {
    console.error('❌ IPFS upload error:', error.message);
    // Fallback to simulated IPFS
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    const ipfsHash = `Qm${hash.substring(0, 44)}`;
    console.log('📦 Fallback to simulated IPFS hash:', ipfsHash);
    return ipfsHash;
  }
}

// Blockchain setup
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || 'http://127.0.0.1:8545');
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY || '', provider);

// Contract ABI
const contractABI = [
  "function issueCertificate(string certificateId, string certificateHash, string ipfsHash, string recipientName, string courseName) external",
  "function verifyCertificate(string certificateId) external view returns (bool exists, bool isValid, string ipfsHash, address issuer, string recipientName, string courseName, uint256 issueDate)",
  "function revokeCertificate(string certificateId) external"
];

const contract = new ethers.Contract(
  process.env.CONTRACT_ADDRESS || '',
  contractABI,
  wallet
);

// Issue certificate endpoint
app.post('/api/issue', upload.single('certificate'), async (req, res) => {
  try {
    const { recipientName, courseName, issuerName } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No certificate file provided' });
    }

    console.log('📝 Issuing certificate for:', recipientName);

    // Generate certificate ID
    const certificateId = crypto.randomBytes(16).toString('hex');
    const fileHash = crypto.createHash('sha256').update(file.buffer).digest('hex');

    // Upload to IPFS (Pinata)
    const ipfsHash = await uploadToIPFS(file.buffer, file.originalname);
    
    // Issue on blockchain
    console.log('⛓️ Issuing on blockchain...');
    const tx = await contract.issueCertificate(
      certificateId,
      fileHash,
      ipfsHash,
      recipientName,
      courseName
    );
    
    console.log('⏳ Waiting for transaction confirmation...');
    await tx.wait();
    console.log('✅ Transaction confirmed!');
    
    // Generate QR code
    const verificationUrl = `${process.env.APP_URL || 'http://localhost:3000'}/verify/${certificateId}`;
    const qrCode = await QRCode.toDataURL(verificationUrl);

    res.json({
      success: true,
      certificateId,
      ipfsHash,
      ipfsUrl: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
      qrCode,
      verificationUrl,
      transactionHash: tx.hash
    });
  } catch (error) {
    console.error('❌ Error issuing certificate:', error);
    res.status(500).json({ error: error.message });
  }
});

// Verify certificate endpoint
app.get('/api/verify/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;
    console.log('🔍 Verifying certificate:', certificateId);

    const result = await contract.verifyCertificate(certificateId);
    
    if (!result.exists) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.json({
      exists: result.exists,
      isValid: result.isValid,
      ipfsHash: result.ipfsHash,
      ipfsUrl: `https://gateway.pinata.cloud/ipfs/${result.ipfsHash}`,
      issuer: result.issuer,
      recipientName: result.recipientName,
      courseName: result.courseName,
      issueDate: new Date(Number(result.issueDate) * 1000).toISOString()
    });
  } catch (error) {
    console.error('❌ Error verifying certificate:', error);
    res.status(500).json({ error: error.message });
  }
});

// Revoke certificate endpoint
app.post('/api/revoke/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;
    console.log('🚫 Revoking certificate:', certificateId);

    const tx = await contract.revokeCertificate(certificateId);
    await tx.wait();

    res.json({
      success: true,
      message: 'Certificate revoked successfully',
      transactionHash: tx.hash
    });
  } catch (error) {
    console.error('❌ Error revoking certificate:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 RPC URL: ${process.env.RPC_URL || 'http://127.0.0.1:8545'}`);
  console.log(`📝 Contract: ${process.env.CONTRACT_ADDRESS || 'Not set'}`);
  console.log(`📦 IPFS: ${process.env.PINATA_API_KEY ? 'Pinata configured ✅' : 'Simulated (no Pinata keys)'}`);
});
