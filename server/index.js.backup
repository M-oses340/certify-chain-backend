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

// IPFS upload function using public gateway
async function uploadToIPFS(fileBuffer) {
  try {
    // Using a public IPFS gateway (Pinata or similar)
    // For demo purposes, we'll simulate IPFS by returning a hash
    // In production, you should use Pinata, Infura, or your own IPFS node
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    const ipfsHash = `Qm${hash.substring(0, 44)}`; // Simulate IPFS hash format
    
    console.log('File uploaded to IPFS (simulated):', ipfsHash);
    return ipfsHash;
  } catch (error) {
    console.error('IPFS upload error:', error);
    throw new Error('Failed to upload to IPFS');
  }
}

// Blockchain setup
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || 'http://127.0.0.1:8545');
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY || '', provider);

// Contract ABI (simplified)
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
      return res.status(400).json({ error: 'Certificate file required' });
    }
    
    // Generate unique certificate ID
    const certificateId = crypto.randomBytes(16).toString('hex');
    
    // Calculate file hash
    const fileHash = crypto.createHash('sha256').update(file.buffer).digest('hex');
    
    // Upload to IPFS
    const ipfsHash = await uploadToIPFS(file.buffer);
    
    // Issue on blockchain
    const tx = await contract.issueCertificate(
      certificateId,
      fileHash,
      ipfsHash,
      recipientName,
      courseName
    );
    
    await tx.wait();
    
    // Generate QR code for verification
    const verificationUrl = `${process.env.APP_URL || 'http://localhost:3000'}/verify/${certificateId}`;
    const qrCode = await QRCode.toDataURL(verificationUrl);
    
    res.json({
      success: true,
      certificateId,
      ipfsHash,
      qrCode,
      verificationUrl,
      transactionHash: tx.hash
    });
    
  } catch (error) {
    console.error('Error issuing certificate:', error);
    res.status(500).json({ error: error.message });
  }
});

// Verify certificate endpoint
app.get('/api/verify/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const result = await contract.verifyCertificate(certificateId);
    
    if (!result.exists) {
      return res.status(404).json({ error: 'Certificate not found' });
    }
    
    res.json({
      exists: result.exists,
      isValid: result.isValid,
      ipfsHash: result.ipfsHash,
      issuer: result.issuer,
      recipientName: result.recipientName,
      courseName: result.courseName,
      issueDate: new Date(Number(result.issueDate) * 1000).toISOString(),
      ipfsUrl: `https://ipfs.io/ipfs/${result.ipfsHash}`
    });
    
  } catch (error) {
    console.error('Error verifying certificate:', error);
    res.status(500).json({ error: error.message });
  }
});

// Revoke certificate endpoint
app.post('/api/revoke/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const tx = await contract.revokeCertificate(certificateId);
    await tx.wait();
    
    res.json({
      success: true,
      message: 'Certificate revoked successfully',
      transactionHash: tx.hash
    });
    
  } catch (error) {
    console.error('Error revoking certificate:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
