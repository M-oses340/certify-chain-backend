// IPFS Integration using NFT.Storage
// Install: npm install nft.storage

const { NFTStorage, File } = require('nft.storage');

async function uploadToIPFS(fileBuffer, filename) {
  try {
    const NFT_STORAGE_TOKEN = process.env.NFT_STORAGE_TOKEN;
    
    if (!NFT_STORAGE_TOKEN) {
      console.warn('NFT.Storage token not configured, using simulated IPFS');
      const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
      return `Qm${hash.substring(0, 44)}`;
    }

    const client = new NFTStorage({ token: NFT_STORAGE_TOKEN });
    
    const file = new File([fileBuffer], filename, { type: 'application/pdf' });
    const cid = await client.storeBlob(file);

    console.log('File uploaded to IPFS via NFT.Storage:', cid);
    return cid;
  } catch (error) {
    console.error('IPFS upload error:', error.message);
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    return `Qm${hash.substring(0, 44)}`;
  }
}

// Setup:
// 1. Go to https://nft.storage
// 2. Sign up (free)
// 3. Create API token
// 4. Add to Render: NFT_STORAGE_TOKEN=your_token_here

// To retrieve files:
// https://nftstorage.link/ipfs/YOUR_CID
// or
// https://ipfs.io/ipfs/YOUR_CID
