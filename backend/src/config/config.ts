// config/config.ts
import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Server configuration
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Algorand configuration
  algorand: {
    network: (process.env.ALGORAND_NETWORK as 'testnet' | 'mainnet' | 'localnet') || 'testnet',
    
    // Algod (Algorand node) configuration
    algodToken: process.env.ALGOD_TOKEN || 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    algodServer: process.env.ALGOD_SERVER || 'https://testnet-api.algonode.cloud',
    algodPort: parseInt(process.env.ALGOD_PORT || '443'),
    
    // KMD (Key Management Daemon) configuration - optional
    kmdToken: process.env.KMD_TOKEN,
    kmdServer: process.env.KMD_SERVER,
    kmdPort: process.env.KMD_PORT ? parseInt(process.env.KMD_PORT) : undefined,
    
    // Creator account mnemonic (should be kept secure in production)
    creatorMnemonic: process.env.CREATOR_MNEMONIC || 'your twenty five word mnemonic phrase goes here make sure to keep it secure in production environment',
    
    // LOOP token asset ID (set after creating the token)
    loopAssetId: process.env.LOOP_ASSET_ID ? parseInt(process.env.LOOP_ASSET_ID) : 745903812,
  },
  // Database configuration (using simple JSON file for demo)
  database: {
    type: 'json',
    path: process.env.DATABASE_PATH || './data/database.json'
  },
  
  // Upload configuration
  uploads: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/quicktime', 'video/x-msvideo'],
    directory: './uploads'
  },
  
  // Verification configuration
  verification: {
    autoVerifyDelay: 10000, // 10 seconds for demo
    enableAIVerification: process.env.ENABLE_AI_VERIFICATION === 'true',
    openaiApiKey: process.env.OPENAI_API_KEY
  }
}

// Environment-specific configurations
if (config.algorand.network === 'localnet') {
  config.algorand.algodServer = 'http://localhost';
  config.algorand.algodPort = 4001;
  config.algorand.kmdServer = 'http://localhost';
  config.algorand.kmdPort = 4002;
} else if (config.algorand.network === 'mainnet') {
  config.algorand.algodServer = 'https://mainnet-api.algonode.cloud';
  config.algorand.algodPort = 443;
}
