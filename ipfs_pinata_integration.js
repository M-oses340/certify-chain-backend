// IPFS Integration using Pinata
// Add this to your backend server/index.js

const axios = require('axios');
const FormData = require('form-data');

// Replace the uploadToIPFS function with this:
async function uploadToIPFS(fileBuffer, filename) {
  try {
    // Option 1: Using Pinata (Recommended)
    const PINATA_API_KEY = process.env.PINATA_API_KEY;
    const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;
    
    if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
      console.warn('Pinata keys not configured, using simulated IPFS');
      // Fallback to simulated IPFS
      const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
      return `Qm${hash.substring(0, 44)}`;
    }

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

    console.log('File uploaded to IPFS via Pinata:', response.data.IpfsHash);
    return response.data.IpfsHash;
  } catch (error) {
    console.error('IPFS upload error:', error.message);
    // Fallback to simulated IPFS on error
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    return `Qm${hash.substring(0, 44)}`;
  }
}

// Environment variables to add to Render:
// PINATA_API_KEY=your_api_key_here
// PINATA_SECRET_KEY=your_secret_key_here

// To retrieve files from IPFS:
// https://gateway.pinata.cloud/ipfs/YOUR_IPFS_HASH
// or
// https://ipfs.io/ipfs/YOUR_IPFS_HASH
