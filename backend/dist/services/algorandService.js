"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlgorandService = void 0;
// services/algorandService.ts
const algosdk_1 = __importDefault(require("algosdk"));
class AlgorandService {
    constructor(config) {
        this.config = config;
        // Initialize Algod client
        this.algodClient = new algosdk_1.default.Algodv2(config.algodToken, config.algodServer, config.algodPort);
        // Initialize KMD client if provided
        if (config.kmdToken && config.kmdServer && config.kmdPort) {
            this.kmdClient = new algosdk_1.default.Kmd(config.kmdToken, config.kmdServer, config.kmdPort);
        }
        // Initialize creator account from mnemonic
        this.creatorAccount = algosdk_1.default.mnemonicToSecretKey(config.creatorMnemonic);
        console.log(`ðŸ”— Algorand Service initialized for ${config.network}`);
        console.log(`ðŸ“‹ Creator address: ${this.creatorAccount.addr}`);
    }
    /**
     * Get account balance in ALGO
     */
    async getAccountBalance(address) {
        try {
            const accountInfo = await this.algodClient.accountInformation(address).do();
            return Number(accountInfo.amount) / 1000000; // Convert microAlgos to Algos
        }
        catch (error) {
            console.error('Error getting account balance:', error);
            throw new Error('Failed to get account balance');
        }
    }
    /**
     * Get asset balance for a specific ASA
     */
    async getAssetBalance(address, assetId) {
        try {
            const accountInfo = await this.algodClient.accountInformation(address).do();
            const asset = accountInfo.assets?.find((a) => a['asset-id'] === assetId);
            return asset ? Number(asset.amount) : 0;
        }
        catch (error) {
            console.error('Error getting asset balance:', error);
            return 0; // Return 0 if account doesn't exist or doesn't have the asset
        }
    }
    /**
     * Get asset information
     */
    async getAssetInfo(assetId) {
        try {
            const assetInfo = await this.algodClient.getAssetByID(assetId).do();
            return {
                id: assetId,
                name: assetInfo.params.name,
                unitName: assetInfo.params.unitName,
                total: assetInfo.params.total,
                decimals: assetInfo.params.decimals,
                creator: assetInfo.params.creator,
                url: assetInfo.params.url,
                metadataHash: assetInfo.params.metadataHash
            };
        }
        catch (error) {
            console.error('Error getting asset info:', error);
            throw new Error('Failed to get asset information');
        }
    }
    /**
     * Create LOOP token as Algorand Standard Asset (ASA)
     */
    async createLoopToken() {
        try {
            // Get suggested transaction parameters
            const suggestedParams = await this.algodClient.getTransactionParams().do();
            // Create asset creation transaction
            const assetCreateTxn = algosdk_1.default.makeAssetCreateTxnWithSuggestedParamsFromObject({
                suggestedParams,
                sender: this.creatorAccount.addr,
                defaultFrozen: false,
                unitName: 'LOOP',
                assetName: 'Greenloop Climate Token',
                manager: this.creatorAccount.addr,
                reserve: this.creatorAccount.addr,
                freeze: undefined,
                clawback: undefined,
                assetURL: 'https://greenloop.io/token',
                assetMetadataHash: undefined,
                total: 1000000000, // 1 billion tokens (considering decimals)
                decimals: 0
            });
            // Sign the transaction
            const signedTxn = assetCreateTxn.signTxn(this.creatorAccount.sk);
            // Submit transaction
            const response = await this.algodClient.sendRawTransaction(signedTxn).do();
            const txId = response.txid;
            // Wait for confirmation
            const confirmedTxn = await this.waitForConfirmation(txId);
            // Extract asset ID from transaction
            const assetId = confirmedTxn['asset-index'];
            console.log(`âœ… LOOP token created with Asset ID: ${assetId}`);
            return assetId;
        }
        catch (error) {
            console.error('Error creating LOOP token:', error);
            throw new Error('Failed to create LOOP token');
        }
    }
    /**
     * Mint LOOP tokens to a user's address
     */
    async mintLoopTokens(recipientAddress, amount) {
        try {
            if (!this.config.loopAssetId) {
                throw new Error('LOOP asset ID not configured');
            }
            // Get suggested transaction parameters
            const suggestedParams = await this.algodClient.getTransactionParams().do();
            // Check if recipient has opted in to the asset
            await this.ensureAssetOptIn(recipientAddress, this.config.loopAssetId);
            // Create asset transfer transaction (from creator to recipient)
            const assetTransferTxn = algosdk_1.default.makeAssetTransferTxnWithSuggestedParamsFromObject({
                suggestedParams,
                sender: this.creatorAccount.addr,
                receiver: recipientAddress,
                amount: amount,
                assetIndex: this.config.loopAssetId
            });
            // Sign the transaction
            const signedTxn = assetTransferTxn.signTxn(this.creatorAccount.sk);
            // Submit transaction
            const response = await this.algodClient.sendRawTransaction(signedTxn).do();
            const txId = response.txid;
            // Wait for confirmation
            await this.waitForConfirmation(txId);
            console.log(`âœ… Minted ${amount} LOOP tokens to ${recipientAddress}`);
            console.log(`ðŸ“„ Transaction ID: ${txId}`);
            return txId;
        }
        catch (error) {
            console.error('Error minting LOOP tokens:', error);
            throw new Error('Failed to mint LOOP tokens');
        }
    }
    /**
     * Ensure user has opted in to receive LOOP tokens
     */
    async ensureAssetOptIn(address, assetId) {
        try {
            const accountInfo = await this.algodClient.accountInformation(address).do();
            const hasAsset = accountInfo.assets?.some((asset) => asset['asset-id'] === assetId) || false;
            if (!hasAsset) {
                // User needs to opt in to the asset
                console.log(`â„¹ï¸ User ${address} needs to opt in to LOOP token`);
                // In a real implementation, you would either:
                // 1. Return an error asking user to opt in
                // 2. Create an opt-in transaction for the user to sign
                // 3. Handle opt-in automatically if you have the user's private key (not recommended)
                // For this demo, we'll assume the opt-in is handled on the frontend
                throw new Error('User must opt in to LOOP token first');
            }
        }
        catch (error) {
            if (error instanceof Error && error.message.includes('account does not exist')) {
                throw new Error('Recipient account does not exist on Algorand');
            }
            throw error;
        }
    }
    /**
     * Create opt-in transaction for user to sign
     */
    async createOptInTransaction(userAddress, assetId) {
        try {
            const suggestedParams = await this.algodClient.getTransactionParams().do();
            const optInTxn = algosdk_1.default.makeAssetTransferTxnWithSuggestedParamsFromObject({
                sender: userAddress,
                receiver: userAddress,
                amount: 0,
                assetIndex: assetId,
                suggestedParams
            });
            // Return transaction as bytes for signing
            return {
                txn: optInTxn,
                txnBytes: Array.from(algosdk_1.default.encodeUnsignedTransaction(optInTxn))
            };
        }
        catch (error) {
            console.error('Error creating opt-in transaction:', error);
            throw new Error('Failed to create opt-in transaction');
        }
    }
    /**
     * Submit signed transaction
     */
    async submitSignedTransaction(signedTxnBytes) {
        try {
            const response = await this.algodClient.sendRawTransaction(signedTxnBytes).do();
            const txId = response.txid;
            await this.waitForConfirmation(txId);
            return txId;
        }
        catch (error) {
            console.error('Error submitting signed transaction:', error);
            throw new Error('Failed to submit transaction');
        }
    }
    /**
     * Wait for transaction confirmation
     */
    async waitForConfirmation(txId, maxRounds = 4) {
        try {
            const status = await this.algodClient.status().do();
            let lastRound = status.lastRound;
            while (true) {
                const pendingInfo = await this.algodClient.pendingTransactionInformation(txId).do();
                if (pendingInfo.confirmedRound !== null && pendingInfo.confirmedRound !== undefined && pendingInfo.confirmedRound > 0) {
                    console.log(`✅ Transaction ${txId} confirmed in round ${pendingInfo.confirmedRound}`);
                    return pendingInfo;
                }
                if (pendingInfo.poolError) {
                    throw new Error(`Transaction ${txId} was rejected: ${pendingInfo.poolError}`);
                }
                lastRound++;
                await this.algodClient.statusAfterBlock(lastRound).do();
                if (lastRound > Number(status.lastRound) + maxRounds) {
                    throw new Error(`Transaction ${txId} not confirmed after ${maxRounds} rounds`);
                }
            }
        }
        catch (error) {
            console.error('Error waiting for confirmation:', error);
            throw new Error('Transaction confirmation failed');
        }
    }
    /**
     * Get transaction history for an account
     */
    async getTransactionHistory(address, assetId) {
        try {
            // Note: This would typically use the Indexer API for better performance
            // For now, we'll return a placeholder
            console.log(`ðŸ“‹ Getting transaction history for ${address}`);
            return [];
        }
        catch (error) {
            console.error('Error getting transaction history:', error);
            throw new Error('Failed to get transaction history');
        }
    }
    /**
     * Validate Algorand address
     */
    static isValidAddress(address) {
        try {
            return algosdk_1.default.isValidAddress(address);
        }
        catch {
            return false;
        }
    }
    /**
     * Convert microAlgos to Algos
     */
    static microAlgosToAlgos(microAlgos) {
        return microAlgos / 1000000;
    }
    /**
     * Convert Algos to microAlgos
     */
    static algosToMicroAlgos(algos) {
        return Math.round(algos * 1000000);
    }
}
exports.AlgorandService = AlgorandService;
//# sourceMappingURL=algorandService.js.map