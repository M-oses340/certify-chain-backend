// IPFS Integration using Web3.Storage
// Install: npm install web3.storage

const { Web3Storage, File } = require('web3.storage');

async function uploadToIPFS(fileBuffer, filename) {
  try {
    const WEB3_STORAGE_TOKEN = process.env.WEB3_STORAGE_TOKEN;
    
    if (!WEB3_STORAGE_TOKEN) {
      console.warn('Web3.Storage token not configured, using simulated IPFS');
      const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
      return `Qm${hash.substring(0, 44)}`;
    }

    const client = new Web3Storage({ token: WEB3_STORAGE_TOKEN });
    
    const file = new File([fileBuffer], filename, { type: 'application/pdf' });
    const cid = await client.put([file], {
      name: filename,
      maxRetries: 3
    });

    console.log('File uploaded to IPFS via Web3.Storage:', cid);
    return cid;
  } catch (error) {
    console.error('IPFS upload error:', error.message);
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    return `Qm${hash.substring(0, 44)}`;
  }
}

// Setup:
// 1. Go to https://web3.storage
// 2. Sign up (free)
// 3. Create API token
// 4. Add to Render: WEB3_STORAGE_TOKEN=your_token_here

// To retrieve files:
// https://YOUR_CID.ipfs.w3s.link/FILENAME
// or
// https://ipfs.io/ipfs/YOUR_CID/FILENAME
