"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/server.ts - Complete Express server
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const morgan_1 = __importDefault(require("morgan"));
const config_1 = require("./config/config");
const algorandService_1 = require("./services/algorandService");
const verificationService_1 = require("./services/verificationService");
const databaseService_1 = require("./services/databaseService");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// Security middleware
app.use((0, helmet_1.default)({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "blob:"],
        },
    },
}));
// General middleware
app.use((0, compression_1.default)());
app.use((0, morgan_1.default)('combined'));
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
}));
app.use(express_1.default.json({ limit: '50mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '50mb' }));
// Serve uploaded files
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../uploads')));
// Create uploads directory if it doesn't exist
const uploadsDir = path_1.default.join(__dirname, '../uploads');
if (!fs_1.default.existsSync(uploadsDir)) {
    fs_1.default.mkdirSync(uploadsDir, { recursive: true });
}
// File upload configuration
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path_1.default.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + extension);
    }
});
const upload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: config_1.config.uploads.maxSize,
        files: 1
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = config_1.config.uploads.allowedTypes;
        const mimetype = allowedTypes.includes(file.mimetype);
        const extname = /\.(jpg|jpeg|png|gif|mp4|mov|avi)$/i.test(file.originalname);
        if (mimetype && extname) {
            return cb(null, true);
        }
        else {
            cb(new Error('Only image and video files are allowed!'));
        }
    }
});
// Initialize services
let algorandService;
let verificationService;
let databaseService;
try {
    algorandService = new algorandService_1.AlgorandService(config_1.config.algorand);
    verificationService = new verificationService_1.VerificationService();
    databaseService = new databaseService_1.DatabaseService(config_1.config.database.path);
    console.log('✅ All services initialized successfully');
}
catch (error) {
    console.error('❌ Error initializing services:', error);
    process.exit(1);
}
const CLIMATE_ACTIONS = [
    {
        id: 'reusable-cups',
        title: 'Use Reusable Cups',
        description: 'Replace single-use cups with reusable alternatives',
        reward: 25,
        category: 'waste-reduction'
    },
    {
        id: 'public-transport',
        title: 'Use Public Transport',
        description: 'Choose eco-friendly transportation options',
        reward: 30,
        category: 'transportation'
    },
    {
        id: 'plant-trees',
        title: 'Plant Trees',
        description: 'Contribute to reforestation efforts',
        reward: 50,
        category: 'conservation'
    },
    {
        id: 'use-leds',
        title: 'Use LED Bulbs',
        description: 'Switch to energy-efficient lighting',
        reward: 20,
        category: 'energy'
    }
];
// Helper function
function getActionById(actionId) {
    return CLIMATE_ACTIONS.find(action => action.id === actionId) || null;
}
// Routes
// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        network: config_1.config.algorand.network,
        services: {
            algorand: !!algorandService,
            verification: !!verificationService,
            database: !!databaseService
        }
    });
});
// Get available climate actions
app.get('/api/actions', (req, res) => {
    res.json({ actions: CLIMATE_ACTIONS });
});
// Get user profile and token balance
app.get('/api/user/:walletAddress', async (req, res) => {
    try {
        const { walletAddress } = req.params;
        // Validate address
        if (!algorandService_1.AlgorandService.isValidAddress(walletAddress)) {
            return res.status(400).json({ error: 'Invalid wallet address' });
        }
        // Get user data from database
        const user = await databaseService.getUser(walletAddress);
        // Get ALGO balance from blockchain
        const algoBalance = await algorandService.getAccountBalance(walletAddress);
        // Get LOOP token balance
        let loopBalance = 0;
        if (config_1.config.algorand.loopAssetId) {
            loopBalance = await algorandService.getAssetBalance(walletAddress, config_1.config.algorand.loopAssetId);
        }
        return res.json({
            walletAddress,
            algoBalance,
            loopTokenBalance: loopBalance,
            completedActions: user?.completedActions || [],
            totalRewards: user?.totalRewards || 0
        });
    }
    catch (error) {
        console.error('Error fetching user data:', error);
        return res.status(500).json({ error: 'Failed to fetch user data' });
    }
});
// Submit proof for verification
app.post('/api/submit-proof', upload.single('proof'), async (req, res) => {
    try {
        const { actionId, walletAddress } = req.body;
        const proofFile = req.file;
        if (!proofFile) {
            return res.status(400).json({ error: 'No proof file uploaded' });
        }
        if (!actionId || !walletAddress) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        // Validate wallet address
        if (!algorandService_1.AlgorandService.isValidAddress(walletAddress)) {
            return res.status(400).json({ error: 'Invalid wallet address' });
        }
        // Validate action exists
        const action = getActionById(actionId);
        if (!action) {
            return res.status(400).json({ error: 'Invalid action ID' });
        }
        // Check if user has already completed this action
        const user = await databaseService.getUser(walletAddress);
        if (user?.completedActions.includes(actionId)) {
            return res.status(400).json({ error: 'Action already completed' });
        }
        // Create verification request
        const verificationRequest = {
            actionId,
            walletAddress,
            proofFile: proofFile.filename,
            timestamp: new Date(),
            status: 'pending'
        };
        // Save to database
        const requestId = await databaseService.saveVerificationRequest(verificationRequest);
        // Start async verification process
        verificationService.processVerification(requestId, verificationRequest)
            .then(async (isVerified) => {
            if (isVerified) {
                try {
                    // Check if LOOP asset exists
                    if (!config_1.config.algorand.loopAssetId) {
                        console.error('LOOP asset ID not configured');
                        await databaseService.updateVerificationStatus(requestId, 'rejected');
                        return;
                    }
                    // Mint LOOP tokens
                    const txId = await algorandService.mintLoopTokens(walletAddress, action.reward);
                    // Update user's completed actions
                    await databaseService.addCompletedAction(walletAddress, actionId, action.reward);
                    // Update verification status
                    await databaseService.updateVerificationStatus(requestId, 'verified', txId, action.reward);
                    console.log(`✅ Successfully rewarded ${walletAddress} with ${action.reward} LOOP tokens`);
                }
                catch (error) {
                    console.error('Error during token minting:', error);
                    await databaseService.updateVerificationStatus(requestId, 'rejected');
                }
            }
            else {
                await databaseService.updateVerificationStatus(requestId, 'rejected');
            }
        })
            .catch(async (error) => {
            console.error('Verification process error:', error);
            await databaseService.updateVerificationStatus(requestId, 'rejected');
        });
        return res.json({
            message: 'Proof submitted successfully',
            requestId,
            status: 'pending',
            expectedReward: action.reward
        });
    }
    catch (error) {
        console.error('Error submitting proof:', error);
        return res.status(500).json({ error: 'Failed to submit proof' });
    }
});
// Check verification status
app.get('/api/verification-status/:requestId', async (req, res) => {
    try {
        const { requestId } = req.params;
        const verification = await databaseService.getVerificationRequest(requestId);
        if (!verification) {
            return res.status(404).json({ error: 'Verification request not found' });
        }
        return res.json(verification);
    }
    catch (error) {
        console.error('Error checking verification status:', error);
        return res.status(500).json({ error: 'Failed to check verification status' });
    }
});
app.get('/api/token-info', async (req, res) => {
    try {
        // Use your pre-existing LOOP token asset ID
        const assetId = config_1.config.algorand.loopAssetId;
        if (!assetId) {
            return res.status(404).json({ error: 'LOOP token asset ID not configured' });
        }
        const assetInfo = await algorandService.getAssetInfo(assetId);
        return res.json(assetInfo);
    }
    catch (error) {
        console.error('Error fetching token info:', error);
        return res.status(500).json({ error: 'Failed to fetch token info' });
    }
});
// Create opt-in transaction for user
app.post('/api/create-optin', async (req, res) => {
    try {
        const { walletAddress } = req.body;
        if (!walletAddress || !algorandService_1.AlgorandService.isValidAddress(walletAddress)) {
            return res.status(400).json({ error: 'Invalid wallet address' });
        }
        if (!config_1.config.algorand.loopAssetId) {
            return res.status(400).json({ error: 'LOOP token not yet created' });
        }
        const optInTxn = await algorandService.createOptInTransaction(walletAddress, config_1.config.algorand.loopAssetId);
        return res.json({
            transaction: optInTxn,
            assetId: config_1.config.algorand.loopAssetId
        });
    }
    catch (error) {
        console.error('Error creating opt-in transaction:', error);
        return res.status(500).json({ error: 'Failed to create opt-in transaction' });
    }
});
// Submit signed transaction
app.post('/api/submit-transaction', async (req, res) => {
    try {
        const { signedTransaction } = req.body;
        if (!signedTransaction) {
            return res.status(400).json({ error: 'No signed transaction provided' });
        }
        // Convert base64 to Uint8Array if needed
        let signedTxnBytes;
        if (typeof signedTransaction === 'string') {
            signedTxnBytes = new Uint8Array(Buffer.from(signedTransaction, 'base64'));
        }
        else {
            signedTxnBytes = new Uint8Array(signedTransaction);
        }
        const txId = await algorandService.submitSignedTransaction(signedTxnBytes);
        return res.json({
            txId,
            message: 'Transaction submitted successfully'
        });
    }
    catch (error) {
        console.error('Error submitting transaction:', error);
        return res.status(500).json({ error: 'Failed to submit transaction' });
    }
});
// Get database statistics
app.get('/api/admin/stats', async (req, res) => {
    try {
        const stats = await databaseService.getStats();
        return res.json(stats);
    }
    catch (error) {
        console.error('Error getting stats:', error);
        return res.status(500).json({ error: 'Failed to get statistics' });
    }
});
// Get user verification requests
app.get('/api/user/:walletAddress/verifications', async (req, res) => {
    try {
        const { walletAddress } = req.params;
        if (!algorandService_1.AlgorandService.isValidAddress(walletAddress)) {
            return res.status(400).json({ error: 'Invalid wallet address' });
        }
        const verifications = await databaseService.getUserVerificationRequests(walletAddress);
        return res.json({ verifications });
    }
    catch (error) {
        console.error('Error getting user verifications:', error);
        return res.status(500).json({ error: 'Failed to get user verifications' });
    }
});
// Create opt-in transaction for user
app.post('/api/create-optin', async (req, res) => {
    try {
        const { walletAddress } = req.body;
        if (!walletAddress || !algorandService_1.AlgorandService.isValidAddress(walletAddress)) {
            return res.status(400).json({ error: 'Invalid wallet address' });
        }
        if (!config_1.config.algorand.loopAssetId) {
            return res.status(400).json({ error: 'LOOP token not yet created' });
        }
        // Check if user has already opted in
        try {
            const balance = await algorandService.getAssetBalance(walletAddress, config_1.config.algorand.loopAssetId);
            if (balance >= 0) {
                return res.json({ message: 'Already opted in', transaction: null });
            }
        }
        catch (error) {
            // Account might not exist yet or hasn't opted in - continue with opt-in
            console.log('Account needs to opt-in to LOOP token');
        }
        const optInTxn = await algorandService.createOptInTransaction(walletAddress, config_1.config.algorand.loopAssetId);
        return res.json({
            transaction: optInTxn.txnBytes,
            assetId: config_1.config.algorand.loopAssetId
        });
    }
    catch (error) {
        console.error('Error creating opt-in transaction:', error);
        return res.status(500).json({ error: 'Failed to create opt-in transaction' });
    }
});
// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Global error handler:', error);
    if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'File too large' });
    }
    if (error.message.includes('Only image and video files')) {
        return res.status(400).json({ error: error.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
});
// 404 handler
app.use((req, res) => {
    return res.status(404).json({ error: 'Route not found' });
});
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('Received SIGTERM signal. Shutting down gracefully...');
    process.exit(0);
});
process.on('SIGINT', () => {
    console.log('Received SIGINT signal. Shutting down gracefully...');
    process.exit(0);
});
// Start server
app.listen(PORT, () => {
    console.log(`🚀 Greenloop server running on port ${PORT}`);
    console.log(`🌿 Environment: ${config_1.config.nodeEnv}`);
    console.log(`🔗 Algorand network: ${config_1.config.algorand.network}`);
    console.log(`📁 Database path: ${config_1.config.database.path}`);
    console.log(`💾 Upload directory: ${uploadsDir}`);
    if (!config_1.config.algorand.loopAssetId) {
        console.log('⚠️  LOOP token not yet created. Use /api/admin/create-token to create it.');
    }
    else {
        console.log(`🪙 LOOP token Asset ID: ${config_1.config.algorand.loopAssetId}`);
    }
});
exports.default = app;
//# sourceMappingURL=server.js.map